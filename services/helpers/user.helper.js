/**
 * Created by kz on 11/24/17.
 */
const uuid = require('uuid');
const _ = require('lodash');

// const generateUniqueId = require('../../lib/generate-uniqueId');
// const generateQrCode = require('../../lib/generate-qr-file.helper');
const { hash } = require('../../lib/hashHelper');

function getNewUserPayload(email, password, personId, signupType, status = 'active') {
    let pwd = hash(password);
    return {
        username: email,
        password: pwd.hash,
        passwordSalt: pwd.salt,
        personId: personId,
        status: status,
        signupType: signupType
    }
}

async function getNewPersonPayload(payload) {
    const personId = uuid.v4();
    // let uniqueId = generateUniqueId(personId);

    return {
        id: personId,
        // uniqueId: uniqueId,
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        // qrPath: await generateQrCode(uniqueId)
    }
}

// function getNewSchoolUserPayload(schoolId, userType, userId, status = 'active', options = {}) {
//     return _.assign(options, {
//         schoolId: schoolId,
//         userType: userType,
//         userId: userId,
//         status: status
//     });
// }

module.exports = {
    getNewUserPayload: getNewUserPayload,
    getNewPersonPayload: getNewPersonPayload,
    // getNewSchoolUserPayload: getNewSchoolUserPayload
};
