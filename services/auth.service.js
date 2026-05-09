const moment = require('moment');
const uuid = require('uuid');
const _ = require('lodash');
const emailValidator = require('email-validator');
const jwt = require('jsonwebtoken');

const userRepository = require('../dal/repositories/user.repository');
const logger = require('../lib/logger');
// const { sendToQueue } = require('../lib/amqp.helper');
const { hash } = require('../lib/hashHelper');
const config = require('../config/appConfig').get();
const { validate } = require('../lib/hashHelper');
// const deviceRepository = require('../dal/repositories/user-devices.repository');

const RESTORE_PASS_TOKEN_TYPE = 'passwordLink';
const REFRESH_TOKEN_TYPE = 'refreshToken';
const RESTORE_PASS_TEMPLATE_KEY = 'RESTORE_PASSWORD_LINK';
const ACTIVE_STATUS = 'active';

class AuthService {
    constructor(secret) {
        this.sharedSecret = secret;
    }

    async loginWithUsername(username, password, endpoint = 'app', ignoreStatus) {
        logger.info('auth: username authentication request', username);

        let isImpersonation = username.includes('>');
        const impersonatedUsers = username.split('>');

        let impersonatedUser;
        if (impersonatedUsers.length === 2) {
            username = impersonatedUsers[0];
            impersonatedUser = impersonatedUsers[1];
        }

        let user = await userRepository.getByName(username);
        if (!user) {
            logger.warn('auth: user not found', username);
            return { success: false, code: 'USER_NOT_FOUND' };
        }

        if (isImpersonation && !user.system_admin) {
            logger.warn('auth: impersonation with non system admin', username);
            return { success: false, code: 'IMPERSONATION_NOT_ALLOWED' };
        }

        if (user.status !== ACTIVE_STATUS && !ignoreStatus) {
            logger.warn('auth: user not active', username);
            return { success: false, code: 'NOT_ACTIVE' };
        }

        if (!validate(password, user.passwordSalt, user.password)) {
            logger.warn('auth: invalid password', username);
            return { success: false, code: 'INVALID_PASSWORD' };
        }

        let loginUser = user;
        if (isImpersonation && impersonatedUser) {
            loginUser = await userRepository.getByName(impersonatedUser);
            if (!loginUser) {
                logger.warn(`auth: impersonated user not found. Username: ${impersonatedUser}`);
                return { success: false, code: 'IMPERSONATION_NOT_ALLOWED' };
            }
        }

        let loginResult = await this._getLoginResult(loginUser, endpoint);

        logger.debug(`auth: user ${loginUser.username} authorized`);
        if (endpoint === 'app' && !isImpersonation) {
            let tokenDescription = await userRepository.getUserToken(loginUser.id, REFRESH_TOKEN_TYPE);
            if (!tokenDescription) {
                tokenDescription = this._generateRefreshToken(loginUser);
                await userRepository.createUserToken(tokenDescription);
            }
              
            loginResult.refreshToken = tokenDescription.token;
            logger.debug(`auth: user ${loginUser.username} authorized, refreshToken is ${loginResult.refreshToken}`);  
        }

        return loginResult;
    }

    async loginWithToken(refreshToken) {
        logger.info('auth: refresh token authentication request', refreshToken);
        let token = await userRepository.getTokenDescriptionByToken(refreshToken, REFRESH_TOKEN_TYPE);
        if (!token) {
            logger.warn('auth: invalid refresh token or token expired', refreshToken);
            return { success: false, message: 'INVALID_TOKEN' };
        }

        await token.update({ usedCount: (token.usedCount + 1) });
        logger.debug(`auth: user ${token.user.username} authorized by refresh token`);

        return this._getLoginResult(token.user, 'app');
    }

    // async registrateDevice(deviceInfo, user) {
    //     const device = await deviceRepository.getDeviceByUser(deviceInfo.userId);
    //     if (device) {
    //         if (device.userId !== user.id) {
    //             await device.destroy();
    //         } else {
    //             await device.update({ lastLogin: new Date() });
    //             return;
    //         }
    //     }

    //     await deviceRepository.createDeviceToken(deviceInfo.pushToken, deviceInfo.userId, deviceInfo.type, user.id);
    // }

    async checkUsername(username) {
        let user = await userRepository.getByName(username);
        return user !== null;
    }

    async checkPassword(username, password) {
        let user = await userRepository.getByName(username);
        if (!user) {
            logger.warn('auth: user not found', username);
            return { success: false, code: 'NOT_FOUND' };
        }
        if (!validate(password, user.passwordSalt, user.password)) {
            logger.warn('auth: invalid password', username);
            return { success: false, message: 'INVALID_PASSWORD' };
        }
        if (!validate(password, user.passwordSalt, user.password)) {
            logger.warn('auth: invalid password', username);
            return { success: false, message: 'INVALID_PASSWORD' };
        }

        return { success: true };
    }

    async revokeRefreshToken(userId) {
        logger.info(`auth: revoke refresh token request. UserID: [${userId}]`);
        let tokenDescription = await userRepository.getUserToken(userId, REFRESH_TOKEN_TYPE);
        if (!tokenDescription) {
            logger.warn('auth: invalid refresh token or token expired', userId);
            return false;
        }

        await tokenDescription.update({ revoked: true });
        return true;
    }

    async changePassword(userToken, password) {
        logger.info(`Change Password Request. token: ${userToken}`);
        let token = await userRepository.getTokenDescriptionByToken(userToken, RESTORE_PASS_TOKEN_TYPE);
        if (!token || token.usedCount > 0) {
            logger.warn(`Valid token not found for restore password. token: ${userToken}`);
            return false;
        }

        await token.update({ usedCount: 1 });

        let passHash = hash(password);
        await token.user.update({ password: passHash.hash, passwordSalt: passHash.salt });
        await this.revokeRefreshToken(token.user.id);
        logger.info(`Password has been updated. Username: [${token.user.username}]`);

        return true;
    }

    async sendRestorePasswordLink(username) {
        logger.info(`Restore password link request. Username: ${username}`);
        let user = await userRepository.getByName(username);
        if (!user) {
            logger.warn(`PASS: RESTORE - username not found ${username}`);
            return;
        }

        let tokenDescription = AuthService._generateRestorePasswordToken(user.id);

        userRepository.createUserToken(tokenDescription);

        const queueResult = await this._sendRestorePasswordMessage(user.id, tokenDescription.token);
        if (!queueResult) {
            throw new Error(`Can not send restore password link. Username: ${username}`);
        }
    }

    async _getLoginResult(user, endpoint) {
        await user.update({ lastLoginDate: new Date(), lastLoginEndpoint: endpoint });
        let token = jwt.sign(user.toJSON(), this.sharedSecret, { expiresIn: config.tokensLifetime.jwt[endpoint] });
        return {
            success: true,
            token: token,
            expiresIn: config.tokensLifetime.jwt[endpoint]
        };
    }

    static _generateRestorePasswordToken(userId) {
        return {
            type: RESTORE_PASS_TOKEN_TYPE,
            token: uuid.v4(),
            expiresOn: moment().add(config.tokensLifetime.restorePassword, 'm'),
            userId: userId,
            usedCount: 0
        };
    }

    _generateRefreshToken(user) {
        return {
            type: REFRESH_TOKEN_TYPE,
            token: jwt.sign({ username: user.username }, this.sharedSecret, {}),
            expiresOn: null,
            userId: user.id,
            revoked: false,
            usedCount: 0
        };
    }

    // async _sendRestorePasswordMessage(userId, token) {
    //     let userEmails = [];
    //     const userPerson = await userRepository.getUserInfo(userId);
    //     if (!userPerson) {
    //         logger.warn(`RESTORE_PASSWORD: User is inactive or does not exist. UserID: ${userId}`);
    //         return Promise.resolve();
    //     }

    //     if (emailValidator.validate(userPerson.username)) {
    //         userEmails.push(userPerson.username);
    //     } else {
    //         if (userPerson.person && userPerson.person.email) {
    //             userEmails.push(userPerson.person.email);
    //         }
    //     }

    //     let mailPayload = {
    //         to: _.uniq(userEmails),
    //         token: token,
    //         templateKey: RESTORE_PASS_TEMPLATE_KEY
    //     };

    //     return await sendToQueue('mta_messages', mailPayload);
    // }
}

module.exports = AuthService;