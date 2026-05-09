const express = require('express');
const router = express.Router();
const AuthService = require('../../services/auth.service');
const { createUserProfile } = require('../../services/user.service');
// const { confirmAccount } = require('../../services/provisioning/provision.service');
const catchAsyncErrors = require('../middlewares/catch-async-errors.function');
const jwtValidation = require('../middlewares/token.validation');
// const pushService = require('../../services/push.service');

let service = new AuthService(process.env['SECRET']);

router.post('/', catchAsyncErrors(async (req, res) => {
    let loginResult = await service.loginWithUsername(req.body.username, req.body.password, req.body.endpoint);

    let status = loginResult.success ? 200 : 400;
    res.status(status).json(loginResult);
}));

router.post('/device', jwtValidation, catchAsyncErrors(async (req, res) => {
     await service.registrateDevice(req.body, req.user);
    res.sendStatus(200);
}));

router.post('/refresh', catchAsyncErrors(async (req, res) => {
    let loginResult = await service.loginWithToken(req.body.refreshToken);

    let status = loginResult.success ? 200 : 401;
    res.status(status).json(loginResult);
}));

// router.post('/confirm', catchAsyncErrors(async (req, res) => {
//     let result = await confirmAccount(req.body.confirmationToken);

//     let status = result ? 200 : 400;
//     res.sendStatus(status);
// }));

router.post('/password/restoreRequest', catchAsyncErrors(async (req, res) => {
    await service.sendRestorePasswordLink(req.body.username);

    res.sendStatus(201);
}));

router.post('/signup', catchAsyncErrors(async (req, res) => {
    if (await _validateUsernameExists(req.body.username)) {
        return res.status(400).json({ error: 'USERNAME', message: "Username already exists." });
    }
    const result = await createUserProfile(req.body);
    if (result && result.success) {
        let loginResult = await service.loginWithUsername(req.body.username, req.body.password, req.body.endpoint, true);
        res.status(201).json(loginResult);
    } else {
        res.status(400).json(result);
    }
}));

router.post('/password/change', catchAsyncErrors(async (req, res) => {
    const result = await service.changePassword(req.body.token, req.body.password);
    if (result) {
        res.sendStatus(201);
    } else {
        res.sendStatus(400);
    }
}));

async function _validateUsernameExists(username) {
    if (!username) {
        return false;
    }
    return await service.checkUsername(username);
}

module.exports = router;
