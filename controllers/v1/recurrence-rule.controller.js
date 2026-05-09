const express = require('express');
const router = express.Router();
const catchAsyncErrors = require('../middlewares/catch-async-errors.function');
const { getRecurrenceRules, getRecurrenceRule, createRecurrenceRule, updateRecurrenceRule, deleteRecurrenceRule } = require('../../services/recurrence-rule.service');

router.get('/', catchAsyncErrors(async (req, res) => {
    console.log("called get recurrenceRules")
    let recurrenceRules = await getRecurrenceRules(req.user.id, req.query);
    res.json(recurrenceRules);
}));

router.get('/:id', catchAsyncErrors(async (req, res) => {
    let recurrenceRule = await getRecurrenceRule(req.params.id);
    res.json(recurrenceRule);
}));

router.post('/', catchAsyncErrors(async (req, res) => {
    let recurrenceRule = await createRecurrenceRule(req.body, req.user.id);
    res.json(recurrenceRule);
}));

router.put('/:id', catchAsyncErrors(async (req, res) => {
    await updateRecurrenceRule(req.params.id, req.body, req.query, req.user.id);
    res.sendStatus(202);
}));


router.delete('/:id', catchAsyncErrors(async (req, res) => {
    let success = await deleteRecurrenceRule(req.params.id, req.query);
    res.json(success);
}));


module.exports = router;