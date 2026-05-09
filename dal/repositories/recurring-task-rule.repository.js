
const db = require('../models');

async function createRecurringTaskRule(ruleData) {
    return await db.RecurringTaskRule.create(ruleData);
}

async function getRecurringTaskRules(id) {
    return await db.RecurringTaskRule.findAll({where: {userId: id}});
}

async function getRecurringTaskRule(ruleId) {
    return await db.RecurringTaskRule.findByPk(ruleId);
}

async function updateRecurringTaskRule(ruleId, updatedData) {
    const rule = await getRecurringTaskRule(ruleId);
    if (!rule) throw new Error('Recurring Task Rule not found');

    return await rule.update(updatedData);
}

async function deleteRecurringTaskRule(ruleId) {
    const rule = await getRecurringTaskRule(ruleId);
    if (!rule) throw new Error('Recurring Task Rule not found');

    return await rule.destroy();
}

async function deleteAllRecurringTaskRules() {
    const rules = await db.RecurringTaskRule.findAll();
    
    if (rules.length === 0) {
        throw new Error('No Recurring Task Rules found');
    }

    // Use Promise.all to delete all rules concurrently
    await Promise.all(rules.map(rule => rule.destroy()));

    return rules.length; // Optionally return the number of deleted rules
}

// You can add additional methods as needed
function getRecurringTaskRulesByUserId(userId) {
    return db.RecurringTaskRule.findAll({
        where: {
            userId
        }
    });
}

function deleteRecurringTaskRule(recurrenceRuleId) {
    return db.RecurringTaskRule.destroy({
        where: { id: recurrenceRuleId }
    });
}

module.exports = {
    createRecurringTaskRule,
    getRecurringTaskRules,
    getRecurringTaskRule,
    updateRecurringTaskRule,
    deleteRecurringTaskRule,
    getRecurringTaskRulesByUserId,
    deleteAllRecurringTaskRules
};
