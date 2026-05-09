const express = require('express');
const router = express.Router();
const catchAsyncErrors = require('../middlewares/catch-async-errors.function');
const { getTask, getTasks, getTasksForSync, createTask, deleteTask, updateTask, archiveCompleted } = require('../../services/task.service');

router.get('/', catchAsyncErrors(async (req, res) => {
    const sync = req.query.sync === 'true' || req.query.sync === '1' || req.query.sync === true;
    if (sync) {
        const updatedSince = req.query.updatedSince || null;
        const tasks = await getTasksForSync(req.user.id, updatedSince);
        res.json(tasks);
    } else {
        const tasks = await getTasks(req.user.id, req.query);
        res.json(tasks);
    }
}));

router.get('/:id', catchAsyncErrors(async (req, res) => {
    let task = await getTask(req.params.id);
    res.json(task);
}));

router.post('/', catchAsyncErrors(async (req, res) => {
    let task = await createTask(req.body, req.user.id);
    res.json(task);
}));

router.put('/archive-completed', catchAsyncErrors(async (req, res) => {
    // console.log(req.userId)
    await archiveCompleted(req.user.id);
    res.sendStatus(202);
}));

router.put('/bulk-complete', catchAsyncErrors(async (req, res) => {
    // console.log(req.body)
    await Promise.all(req.body.tasks.map((task) => {
        return updateTask(task.id, {status: task.status}, null, req.user.id)
    }));

    res.sendStatus(201);
}))

router.put('/:id', catchAsyncErrors(async (req, res) => {
    // console.log(req.user.id)
    let task = await updateTask(req.params.id, req.body, req.query, req.user.id);
    // console.log(task)
    res.json(task);
    // res.sendStatus(202);
}));


router.delete('/:id', catchAsyncErrors(async (req, res) => {
    let success = await deleteTask(req.params.id, req.query);
    res.json(success);
}));


module.exports = router;