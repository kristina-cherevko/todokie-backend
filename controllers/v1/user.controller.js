const express = require('express');
const router = express.Router();
const userService = require('../../services/user.service');
const {getUserPerson} = require('../../dal/repositories/user.repository');
const AuthService = require('../../services/auth.service');
let authService = new AuthService(process.env['SECRET']);

const catchAsyncErrors = require('../middlewares/catch-async-errors.function');

router.get('/', catchAsyncErrors(async (req, res) => {
    // console.log(req.user.id)
    let userInfo = await userService.getUserInfo(req.user.id);
    res.json(userInfo)
}));

router.get('/person', catchAsyncErrors(async (req, res) => {
    let person = await getUserPerson(req.user.id);
    res.json(person)
}));

router.post('/person', catchAsyncErrors(async (req, res) => {
    const account = req.body.account;
    if (!await  _validateAccountPassword(req.user.username, account)) {
        res.status(400).json({error: 'INVALID_PASSWORD'});
    } else {
        let person = await userService.setUserPerson(req.user.id, req.body);
        res.json(person)
    }
}));

async function _validateAccountPassword(username, account) {
    if (account && account.password) {
        if (!account.oldPassword) {
            return false;
        }

        const oldPasswordResult = await authService.checkPassword(username, account.oldPassword);
        if (!oldPasswordResult.success) {
            return false
        }
    }

    return true;
}

module.exports = router;