const express = require('express');
const jwtValidation = require('../middlewares/token.validation');
const getUserProfile = require('../middlewares/user-profile.middleware');
// const schoolPerson = require('../middlewares/school-person.middleware');
// const checkSubscriptionExpiration = require('../middlewares/subscription-expiration-check.validation');
let router = express.Router();
router.get('/', function (req, res) {
    res.send("Welcome to TODO API V1");
});

router.use('/auth', require('./auth.controller'));
// router.use('/app', require('./app.controller'));
router.use('/user', jwtValidation, require('./user.controller'));

router.use('/task', jwtValidation, require('./task.controller'));
router.use('/rule', jwtValidation, require('./recurrence-rule.controller'));
router.use('/checklist', jwtValidation, require('./checklist.controller'));
router.use('/project', jwtValidation, require('./project.controller'));
router.use('/tasklist', jwtValidation, require('./tasklist.controller'));

module.exports = router;