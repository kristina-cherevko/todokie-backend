const userService = require('../../services/user.service');
const _ = require('lodash');


async function getUserProfile(req, res, next) {

    if (req.method === 'OPTIONS') {
        next();
        return;
    }
    let userId = req.headers['userid'] || req.query.userId;
    if (!userId) {
        return res.status(401).json({ message: 'USER_ID_NOT_PROVIDED' });
    }

    try {
        req.userId = userId;
        next();
    }
    catch (err) {
        return res.status(401).json({ message: err.message, name: err.name });
    }
}

module.exports = getUserProfile;
