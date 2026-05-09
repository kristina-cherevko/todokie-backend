let db = require('../models');
const _ = require('lodash');
const moment = require('moment');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const getPersonInclude = require('./helpers/get-person-include.helper');

async function getByName(username) {
    return db.User.findOne({
        where: {
            username: { [Op.iLike]: username }
        }
    });
}

function createSchoolUser(payload) {
    if (payload && payload.user) {
        payload.user.system_admin = false;
    }
    return db.SchoolUser.create(payload, { include: [{ model: db.User, as: 'user' }] });
}

function getSchoolUser(id) {
    return db.SchoolUser.findOne({ where: { id: id } });
}

function getSchoolUserByUserId(userId, type, schoolId) {
    return db.SchoolUser.findOne({
        where: {
            userId: userId,
            userType: type,
            schoolId: schoolId
        }
    });
}

function deleteSchoolUser(condition) {
    return db.SchoolUser.destroy({ where: condition });
}

function resetPersonValidationFlags(userId) {
    return db.SchoolUser.update({ personConfirmationRequired: false }, { where: { userId: userId } });
}

function getUserInfo(userId, includeAddress = false) {
    let query = {
        where: {
            id: userId,
        },
        include: [
            {
                model: db.Person, // Make sure the model name is correct
                as: 'person', // Use the appropriate alias based on your associations
                attributes: ['id', 'firstName', 'lastName', 'email'], // Include email
            },
        ]
    };

    query.attributes = ['id', 'username'];

    // let schoolInclude = {
    //     model: db.School,
    //     as: 'school',
    //     attributes: ['id', 'name', 'logoPath', 'currentYearId', 'subscriptionType', 'subscriptionExpire']
    // };

    // query.include = [getPersonInclude(includeAddress), {
    //     model: db.SchoolUser, as: 'persons',
    //     attributes: ['id', 'schoolId', 'userType', 'staffId', 'studentId', 'parentId', 'personConfirmationRequired'],
    //     where: { status: 'active' },
    //     required: false,
    //     include: [schoolInclude]
    // }];

    return db.User.findOne(query);
}

function createUserProfile(payload) {
    if (payload && payload.user) {
        payload.user.system_admin = false;
    }
    return db.User.create(payload);
}

function getUserPerson(userId) {
    const query = {
        include: [{
            model: db.User, as: 'users',
            attributes: [],
            where: { id: userId }
        }, {
            model: db.Address,
            as: 'postalAddress'
        }]
    };

    return db.Person.findOne(query);
}

function getSchoolPersons(userId, schoolId) {
    let query = {
        attributes: ['id', 'schoolId', 'userType', 'staffId', 'parentId', 'studentId'],
        where: { status: 'active', userId: userId }
    };
    return db.SchoolUser.findAll(query);
}

function getPermissions(userId, schoolId) {
    let roleInclude = {
        model: db.Role, as: 'role',
        attributes: ['id'],
        where: { isActive: true },
        include: [{
            model: db.SchoolUser, as: 'users',
            attributes: ['schoolId'],
            where: { userId: userId }
        }]
    };

    if (schoolId) {
        roleInclude.where[Op.or] = [{ schoolId: schoolId }, { schoolId: { [Op.eq]: null } }]
    }

    let query = {
        where: {
            value: true
        },
        attributes: ['permissionKey'],
        include: [roleInclude]
    };

    return db.RolePermission.findAll(query);

}

function createUserToken(payload) {
    return db.UserToken.create(payload);
}

function getTokenDescriptionByToken(token, tokenType = null) {
    let query = {
        where: {
            token: token,
            revoked: false,
            expiresOn: {
                [Op.or]: {
                    [Op.gte]: moment().toDate(),
                    [Op.eq]: null
                }
            }
        },

        include: [{
            model: db.User, as: 'user'
        }]
    };

    if (token) {
        _.assign(query.where, { type: tokenType });
    }

    return db.UserToken.findOne(query);
}

function getUserToken(userId, tokenType) {
    let query = {
        where: {
            type: tokenType,
            revoked: false,
            expiresOn: {
                [Op.or]: {
                    [Op.gte]: moment().toDate(),
                    [Op.eq]: null
                }
            },
            userId: userId
        },
        order: [['createdAt', 'DESC']],
        include: [{
            model: db.User, as: 'user'
        }]
    };
    return db.UserToken.findOne(query);
}

function setUserPassword(userId, pwd) {
    return db.User.update({ password: pwd.hash, passwordSalt: pwd.salt }, { where: { id: userId } });
}

module.exports = {
    getByName: getByName,

    createSchoolUser: createSchoolUser,
    deleteSchoolUser: deleteSchoolUser,
    getSchoolUser: getSchoolUser,
    getSchoolUserByUserId: getSchoolUserByUserId,

    getUserInfo: getUserInfo,

    createUserProfile: createUserProfile,
    getUserPerson: getUserPerson,
    setUserPassword: setUserPassword,

    getSchoolPersons: getSchoolPersons,
    createUserToken: createUserToken,

    getPermissions: getPermissions,

    getTokenDescriptionByToken: getTokenDescriptionByToken,
    getUserToken: getUserToken,

    resetPersonValidationFlags: resetPersonValidationFlags
};
