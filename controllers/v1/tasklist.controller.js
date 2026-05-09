const express = require('express');
const router = express.Router();
const catchAsyncErrors = require('../middlewares/catch-async-errors.function');
const { getTasklist, getTasklists, createTasklist, deleteTasklist, updateTasklist } = require('../../services/tasklist.service');

router.get('/', catchAsyncErrors(async (req, res) => {
    console.log("called get tasklists")
    let tasklists = await getTasklists(req.user.id);
    res.json(tasklists);
}));

router.get('/:id', catchAsyncErrors(async (req, res) => {
        let tasklist = await getTasklist(req.params.id);
        res.json(tasklist);
    }));

router.post('/', catchAsyncErrors(async (req, res) => {
        let tasklist = await createTasklist(req.body, req.user.id);
        res.json(tasklist);
    }));

router.put('/:id', catchAsyncErrors(async (req, res) => {
        await updateTasklist(req.params.id, req.body);
        res.sendStatus(202);
    }));

router.delete('/:id', catchAsyncErrors(async (req, res) => {
        let news = await deleteTasklist(req.params.id);
        res.json(news);
    }));

module.exports = router;