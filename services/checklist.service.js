const checklistRepository = require('../dal/repositories/checklist-item.repository')

function getChecklistItems(userId) {
    return checklistRepository.getChecklistItems(userId);
}

function createChecklistItem(checklistInfo, userId) {
    checklistInfo.userId = userId
    return checklistRepository.createChecklistItem(checklistInfo);
}

async function getChecklistItem(id) {
    return checklistRepository.getChecklistItem(id)
}

async function deleteChecklistItem(id) {
    let checklistItem = checklistRepository.getChecklistItem(id);
    if (!checklistItem) {
        return false;
    }
    await checklistRepository.deleteChecklistItem(id);
    return true;
}

async function updateChecklistItem(id, checklistInfo) {
    let checklistItem = await checklistRepository.getChecklistItem(id);
    if (!checklistItem) {
        throw new Error('ChecklistItem not found');
    }
    return checklistItem.update(checklistInfo);
}

module.exports = {
    getChecklistItems, 
    getChecklistItem,
    createChecklistItem,
    updateChecklistItem,
    deleteChecklistItem
}