const recurrenceRuleRepository = require('../dal/repositories/recurring-task-rule.repository')

function getRecurrenceRules(userId) {
    return recurrenceRuleRepository.getRecurringTaskRules(userId);
}

function createRecurrenceRule(recurrenceRuleInfo, userId) {
    recurrenceRuleInfo.userId = userId
    return recurrenceRuleRepository.createRecurringTaskRule(recurrenceRuleInfo);
}

async function getRecurrenceRule(id) {
    return recurrenceRuleRepository.getRecurringTaskRule(id)
}

async function deleteRecurrenceRule(id) {
    let recurrenceRule = recurrenceRuleRepository.getRecurringTaskRule(id);
    if (!recurrenceRule) {
        return false;
    }
    await recurrenceRuleRepository.deleteRecurrenceRule(id);
    return true;
}

async function updateRecurrenceRule(id, recurrenceRuleInfo) {
    let recurrenceRule = await recurrenceRuleRepository.getRecurringTaskRule(id);
    if (!recurrenceRule) {
        throw new Error('RecurrenceRule not found');
    }
    return recurrenceRule.update(recurrenceRuleInfo);
}

module.exports = {
    getRecurrenceRules, 
    getRecurrenceRule,
    createRecurrenceRule,
    updateRecurrenceRule,
    deleteRecurrenceRule
}