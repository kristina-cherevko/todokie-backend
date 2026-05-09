/**
 * Created by kz on 6/29/17.
 */
const uuid = require('uuid');
const emailValidator = require('email-validator');
const logger = require('../lib/logger');

// const ParentRepository = require('../../dal/repositories/parent.repository');
// const StudentRepository = require('../../dal/repositories/student.repository');
// const SchoolRepository = require('../../dal/repositories/school.repository');

const userRepository = require('../dal/repositories/user.repository');
const personRepository = require('../dal/repositories/person.repository');
const tasklistRepository = require('../dal/repositories/tasklist.repository');
// const tokenRepository = require('../dal/repositories/provisioning/invite-tokens.repository');
const _ = require('lodash');
// const cache = require('../../lib/cache/cache.instance');
const { hash } = require('../lib/hashHelper');
const { getNewPersonPayload, getNewUserPayload } = require('./helpers/user.helper');
// const { getSettings } = require('../school/school-settings.service');
// const { sendConfirmEmailLink } = require('../provisioning/provision.service');
// const { processToken } = require('../provisioning/invite-token.service');
// const updatePerson = require('../helpers/person-update.helper');
// const { getSchoolTeachersCacheKey } = require('../../lib/cache/cache-keys.helper');

// const PROFILE_CACHE_KEY_POLICY = 'persons';

// const _studentRepository = new StudentRepository();
// const _parentRepository = new ParentRepository();
// const _schoolRepository = new SchoolRepository();

async function createUserProfile(payload) {
    let person = null;
    let inviteToken = null;
    // if (payload.inviteCode) {
    //     inviteToken = await tokenRepository.getTokenDetails(payload.inviteCode);

    //     if (inviteToken.expired() || !inviteToken.active()) {
    //         return { success: false, user: null, errorCode: 'TOKEN_INACTIVE' };
    //     }

    //     // if (inviteToken && inviteToken.personId) {
    //     //     person = await personRepository.getPerson(inviteToken.personId);
    //     // }
    // }

    if (payload.parentConsent && (!inviteToken || inviteToken.inviteType !== 'consent')) {
        return { success: false, user: null, errorCode: 'INVALID_TOKEN' };
    }

    // if (person) {
    // await person.update({ firstName: payload.firstName, lastName: payload.lastName, email: payload.email });
    // } else {
    person = await personRepository.createPerson(await getNewPersonPayload(payload));
    // }

    const userPayload = getNewUserPayload(payload.username, payload.password, person.id, payload.signupType);
    const user = await userRepository.createUserProfile(userPayload);
    // console.log(user)
    let tasklistInfo = {name: 'Personal', color: '#7f56d9', userId: user.id}
    console.log(tasklistInfo)
    const tasklist = await tasklistRepository.createTasklist(tasklistInfo)
    // if (inviteToken) {
    //     await processToken(inviteToken.token, user);
    // }

    let email = emailValidator.validate(payload.username) ? payload.username : payload.email;

    if (!email) {
        logger.error(`Email not valid for user registration. Username: ${payload.username}`);
    } else {
        // try {
        //     await sendConfirmEmailLink(payload.username, email);
        // }
        // catch (ex) {
        //     logger.error(ex);
        // }
    }

    return { success: true, user: user };
}

async function setUserPerson(userId, payload) {
    const person = await userRepository.getUserPerson(userId);
    // if (person) {
    //     await updatePerson(person, payload.person);
    // }

    if (payload.account && payload.account.password) {
        const pwd = hash(payload.account.password);
        await userRepository.setUserPassword(userId, pwd);
    }
    await userRepository.resetPersonValidationFlags(userId);

    // const userInfo = await getUserInfo(userId);

    // if (userInfo && userInfo.persons) { //clear staff caches
    //     userInfo.persons.map((person) => {
    //         if (person.userType === 'Staff') {
    //             cache.deleteCache(getSchoolTeachersCacheKey(person.schoolId));
    //         }
    //     });
    // }
}

async function getUserInfo(userId) {
    let userInfo = await userRepository.getUserInfo(userId, true);
    if (userInfo === null) {
        return null;
    }

    userInfo = userInfo.get({ plain: true });
    // let permissions = await userRepository.getPermissions(userId);

    // await Promise.all(userInfo.persons.map(async (person) => {
    //     if (person.userType === 'Staff') {
    //         person.permissions = _.chain(permissions, { schoolId: person.schoolId }).map('permissionKey').value();
    //         person.schoolLimits = await _schoolRepository.getSchoolLimits(person.schoolId);
    //     } else {
    //         person.permissions = [];
    //     }
    //     person.gradeLevels = await _schoolRepository.getGradeLevels(person.schoolId);
    //     person.settings = await getSettings(person.schoolId);
    //     person.person = _.clone(userInfo.person); //NOTE: backward compatibility with previous mobile app
    //     // if (person.school && person.school.currentYearId) {
    //     //     person.schoolYear = await _schoolRepository.getSchoolYear(person.school.currentYearId);
    //     // }

    //     // if (person.userType === 'Parent') {
    //     //     person.students = await _parentRepository.getParentStudents(person.parentId, true);
    //     // }

    //     // if (person.userType === 'Student') {
    //     //     const student = await _studentRepository.getStudent(person.studentId);
    //     //     person.students = [student];
    //     // }
    // }));

    return userInfo;
}

// async function getUserSchoolPerson(userId, schoolId) {
//     let cacheKey = 'usr_' + userId + '_sch' + schoolId + '_prof';
//     let person = await
//         cache.get(cacheKey, PROFILE_CACHE_KEY_POLICY);
//     if (!person) {
//         let persons = await userRepository.getSchoolPersons(userId, schoolId);
//         let permissions = await userRepository.getPermissions(userId, schoolId);
//         const school = await _schoolRepository.getSchoolById(schoolId);

//         person = {
//             persons: persons,
//             timezone: school.timezone,
//             schoolStatus: school.status,
//             permissions: _.map(permissions, 'permissionKey')
//         };
//         cache.set(cacheKey, person, PROFILE_CACHE_KEY_POLICY);
//     }

//     return person;
// }

module.exports = {
    createUserProfile: createUserProfile,

    // getUserSchoolPerson: getUserSchoolPerson,
    getUserInfo: getUserInfo,
    setUserPerson: setUserPerson
};