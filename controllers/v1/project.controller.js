const express = require('express');
const router = express.Router();
const catchAsyncErrors = require('../middlewares/catch-async-errors.function');
const { getProject, getProjects, createProject, deleteProject, updateProject } = require('../../services/project.service');

router.get('/', catchAsyncErrors(async (req, res) => {
    let projects = await getProjects(req.user.id);
    res.json(projects);
}));

router.get('/:id', catchAsyncErrors(async (req, res) => {
        let project = await getProject(req.params.id);
        res.json(project);
    }));

router.post('/', catchAsyncErrors(async (req, res) => {
        let project = await createProject(req.body, req.user.id);
        res.json(project);
    }));

router.put('/:id', catchAsyncErrors(async (req, res) => {
        await updateProject(req.params.id, req.body);
        res.sendStatus(202);
    }));

router.delete('/:id', catchAsyncErrors(async (req, res) => {
        let news = await deleteProject(req.params.id);
        res.json(news);
    }));

module.exports = router;