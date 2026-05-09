const tasklistRepository = require('../dal/repositories/tasklist.repository')
const checklistItemRepository = require('../dal/repositories/checklist-item.repository');
function getTasklists(userId) {
    return tasklistRepository.getTasklists(userId);
}

function createTasklist(tasklistInfo, userId) {
    tasklistInfo.userId = userId
    return tasklistRepository.createTasklist(tasklistInfo);
}

async function getTasklist(id) {
    return tasklistRepository.getTasklist(id)
}

async function deleteTasklist(id) {
    let tasklist = tasklistRepository.getTasklist(id);
    if (!tasklist) {
        return false;
    }
    await tasklistRepository.deleteTasklist(id);
    return true;
}

async function updateTasklist(id, tasklistInfo) {
    let tasklist = await tasklistRepository.getTasklist(id);
    if (!tasklist) {
        throw new Error('Tasklist not found');
    }
    return tasklist.update(tasklistInfo);
}

module.exports = {
    getTasklists, 
    getTasklist,
    createTasklist,
    updateTasklist,
    deleteTasklist
}