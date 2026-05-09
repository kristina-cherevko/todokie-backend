const jwt = require('jsonwebtoken');
const {promisify} = require('util');
const jwtVerifyAsync = promisify(jwt.verify);
const UserModel = require('../../lib/permissions/user-model');
const logger = require('../../lib/logger');

async function jwtValidation(req, res, next) {

    if (req.method === 'OPTIONS') {
        next();
        return;
    }

    let token = req.headers['authorization'] || req.query.token;
    if (!token) {
        logger.error('Token Validation Error', 'NO_TOKEN_PROVIDED');
        return res.status(401).json({message: 'NO_TOKEN_PROVIDED'});
    }

    if (req.headers['authorization']) {
        let tokenContent = token.split(' ');
        if (tokenContent.length < 2 || tokenContent[0] !== 'Bearer') {
            logger.error('Token Validation Error', 'INCORRECT_TOKEN_FORMAT');
            return res.status(401).json({message: 'INCORRECT_TOKEN_FORMAT'});
        }
        token = tokenContent[1];
    }

    try {
        const userData = await jwtVerifyAsync(token, req.app.get('secret'));
        req.user = new UserModel(userData);

        next();
    }
    catch (err) {
        logger.warn('Token Validation Error', err);
        return res.status(401).json({message: err.message, name: err.name});
    }
}

module.exports = jwtValidation;