const db = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

function createSystemTasklists() {
    const systemTasklists = [
        { name: 'Inbox', isSystem: true },
        { name: 'Today', isSystem: true },
        { name: 'Anytime', isSystem: true },
        { name: 'Someday', isSystem: true },
        { name: 'Logbook', isSystem: true }
    ];

    // Assuming `Tasklist` is your Sequelize model
    return Tasklist.bulkCreate(systemTasklists);
}

function createTasklist(tasklist) {
    return db.Tasklist.create(tasklist);
}

function getTasklists(userId) {

    let query = {
        where: { userId: userId },
        include: [{
            model: db.Project,
            as: 'projects'
        }
        ],
        order: [['createdAt', 'ASC']]
    }
   
    
    return db.Tasklist.findAll(query)
}

function updateTasklist(id, tasklist) {
    return db.Tasklist.update(tasklist, { where: { id: id } });
}

function getTasklist(tasklistId) {
    return db.Tasklist.findOne({where: { id: tasklistId }});
}

function deleteTasksByTasklist(tasklistId) {
    
    return db.Task.destroy({ where: { tasklistId } });
}

function deleteProjectsByTasklist(tasklistId) {
    return db.Project.destroy({ where: { tasklistId } });
}
function deleteTasklist(tasklistId) {    // First, delete the checklist items related to the tasklist's tasks
    // db.ChecklistItem.destroy({
    //     where: {
    //         taskId: {
    //             [Op.in]: db.sequelize.literal(`SELECT id FROM "Tasks" WHERE tasklistId = '${tasklistId}'`)
    //         }
    //     }
    // });
    // deleteTasksByTasklist(tasklistId)
    // deleteProjectsByTasklist(tasklistId)
    return db.Tasklist.destroy({ where: { id: tasklistId }});    
}

module.exports = {
    createSystemTasklists,
    getTasklists,
    createTasklist,
    getTasklist,
    updateTasklist,
    deleteTasklist,
    deleteTasksByTasklist,
    deleteProjectsByTasklist
}