/**
 * Created by kz on 8/20/17.
 */
const express = require('express');
const router = express.Router();
const config = require('../../config/appConfig').get();
const catchAsyncErrors = require('../middlewares/catch-async-errors.function');
const moment = require('moment');

router.get('/version', catchAsyncErrors(async (req, res) => {
    if (!req.query.platform) {
        res.sendStatus(400);
    } else if (!config.appVersion[req.query.platform]) {
        res.sendStatus(400);
    } else {
        let version = config.appVersion[req.query.platform];
        version.currentUtc = moment().utc();
        res.json(version);
    }
}));

module.exports = router;