const { where } = require('sequelize');
const db = require('../models');

function getChecklistItemsByTaskId(taskId) {
    return db.ChecklistItem.findAll({ where: { taskId: taskId } })
}

function createChecklistItem(checklistItem) {
    return db.ChecklistItem.create(checklistItem);
}

function getChecklistItems(userId) {
    let query = {
        where: { userId: userId }
    }
    return db.ChecklistItem.findAll(query)
}

function updateChecklistItem(id, checklistItem) {
    return db.ChecklistItem.update(checklistItem, { where: { id: id } });
}

function getChecklistItem(checklistItemId) {
    let query = {
        where: { id: checklistItemId },
        // include: [{
        //     model: db.Task, as: "tasks", required: true
        // }]
    }
    return db.ChecklistItem.findOne(query);
}

function deleteChecklistItem(checklistItemId) {
    return db.ChecklistItem.destroy({
        where: { id: checklistItemId }
    });
}

function deleteChecklistItemsByRuleId(ruleId) {
    return db.ChecklistItem.destroy({
        where: {
            recurrenceRuleId: ruleId
        }
    })
}

function deleteChecklistItemsByTaskId(taskId) {
    return db.ChecklistItem.destroy({
        where: {
            taskId: taskId
        }
    })
}

module.exports = {
    getChecklistItems,
    createChecklistItem,
    getChecklistItem,
    updateChecklistItem,
    deleteChecklistItem,
    getChecklistItemsByTaskId,
    deleteChecklistItemsByRuleId,
    deleteChecklistItemsByTaskId
}