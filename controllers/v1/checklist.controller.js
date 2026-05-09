const express = require('express');
const router = express.Router();
const catchAsyncErrors = require('../middlewares/catch-async-errors.function');
const { getChecklistItems, getChecklistItem, createChecklistItem, deleteChecklistItem, updateChecklistItem } = require('../../services/checklist.service');

router.get('/', catchAsyncErrors(async (req, res) => {
    console.log("called get tasklists")
    let tasklists = await getChecklistItems(req.user.id);
    res.json(tasklists);
}));

router.get('/:id', catchAsyncErrors(async (req, res) => {
        let tasklist = await getChecklistItem(req.params.id);
        res.json(tasklist);
    }));

router.post('/', catchAsyncErrors(async (req, res) => {
        let tasklist = await createChecklistItem(req.body, req.user.id);
        res.json(tasklist);
    }));

router.put('/:id', catchAsyncErrors(async (req, res) => {
        await updateChecklistItem(req.params.id, req.body);
        res.sendStatus(202);
    }));

router.delete('/:id', catchAsyncErrors(async (req, res) => {
        let news = await deleteChecklistItem(req.params.id);
        res.json(news);
    }));

module.exports = router;