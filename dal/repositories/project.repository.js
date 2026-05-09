const db = require('../models');

function createProject(project) {
    return db.Project.create(project);
}

function getProjects(userId) {
    let query = {
        where: { userId: userId },
        include: [{
            model: db.Task,
            as: 'tasks',
            // attributes: [] // We don't need the actual tasks, just the count
        }],
        // attributes: {
        //     include: [
        //         [db.Sequelize.fn('COUNT', db.Sequelize.col('tasks.id')), 'taskCount']
        //     ]
        // },
        // group: ['Project.id']
    }
    return db.Project.findAll(query)
}

function updateProject(id, project) {
    return db.Project.update(project, { where: { id: id } });
}

function getProject(projectId) {
    let query = {
        where: { id: projectId },
        // include: [{
        //     model: db.Task, as: "tasks", required: true
        // }]
    }
    return db.Project.findOne(query);
}

function deleteProject(projectId) {
    return db.Project.destroy({
        where: { id: projectId }
    });    
}

module.exports = {
    getProjects,
    createProject,
    getProject,
    updateProject,
    deleteProject
}