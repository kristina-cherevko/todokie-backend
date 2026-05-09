const db = require('../models');
const { fn, col, literal } = require('sequelize');
const moment = require('moment');

function taskDetailIncludes() {
    return [{
        model: db.Project,
        as: 'project',
    }, {
        model: db.Tasklist,
        as: 'tasklist',
    }, {
        model: db.ChecklistItem,
        as: 'checklistItems',
    }, {
        model: db.RecurringTaskRule,
        as: 'recurrenceRule',
        attributes: ['id', 'frequency', 'isCustom', 'interval', 'daysOfWeek', 'daysOfMonth', 'monthsOfYear', 'recurrenceStart', 'recurrenceEnd'],
    }];
}

const taskListAttributes = ['id', 'name', 'notes', 'dueDate', 'projectId', 'tasklistId', 'status', 'when', 'color', 'createdAt', 'updatedAt', 'deletedAt', 'parentId', 'tasklistOrder', 'dayOrder', 'completedAt', 'recurrenceRuleId'];

function createTask(task) {
    return db.Task.create(task).then((created) =>
        db.Task.findByPk(created.id, {
            include: taskDetailIncludes(),
            attributes: taskListAttributes,
        })
    );
}

function createTasks(tasks) {
    return db.Task.bulkCreate(tasks, {
        returning: true // This option ensures that the method returns the inserted records
    });
}

/**
 * Full or incremental task sync — no recurrence materialization, no “today” filtering.
 *
 * Full sync (updatedSince = null): returns all non-deleted tasks.
 * Incremental sync (updatedSince set): returns tasks touched (created/updated/deleted)
 * after the given timestamp, including soft-deleted rows so the client can purge them.
 */
function getTasksForSync(userId, updatedSince) {
    if (updatedSince) {
        const since = new Date(updatedSince);
        return db.Task.findAll({
            where: {
                userId,
                [db.Sequelize.Op.or]: [
                    { updatedAt: { [db.Sequelize.Op.gt]: since } },
                    { deletedAt: { [db.Sequelize.Op.gt]: since } },
                ],
            },
            include: taskDetailIncludes(),
            attributes: taskListAttributes,
            order: [['updatedAt', 'ASC']],
            paranoid: false,
        });
    }

    return db.Task.findAll({
        where: { userId },
        include: taskDetailIncludes(),
        attributes: taskListAttributes,
        order: [['updatedAt', 'ASC']],
    });
}

function getTasks(userId, params) {
    let query = {
        where: {
            userId: userId, 
        },
        include: taskDetailIncludes(),
        attributes: taskListAttributes,
        order: [
            // 'in_progress' tasks first
            [literal(`CASE 
                WHEN status = 'in_progress' THEN 1 
                WHEN status = 'open' THEN 2 
                WHEN status = 'done' THEN 3 
                END`), 'ASC'],
            // Sort by name alphabetically as a secondary sorting method
            // ['name', 'ASC'],
            [fn('lower', col('Task.name')), 'ASC'],
        ],
    };
    if (params.dueDate) {
        // Convert dueDate to appropriate date in the user's timezone if needed
        const dueDate = moment.tz(params.dueDate, params.timezone || 'UTC').startOf('day').toDate();
        query.where.dueDate = {
            [db.Sequelize.Op.gte]: dueDate, // Filter tasks with dueDate >= provided dueDate
        };
    }
    
    return db.Task.findAll(query)
}

function updateTask(id, task) {
    return db.Task.update(task, { where: { id: id }, returning: true, plain: true });
}

function archiveCompletedTasks(userId) {
    return db.Task.update(
        { when: 'done' }, // Update the 'when' field to 'done'
        {
            where: {
                userId: userId,        // Ensure we're only updating tasks for the specific user
                status: 'done',
                recurrenceRuleId: null
                      // Only archive tasks that are marked as completed
            }
        }
    );
}

function getTask(taskId) {
    return db.Task.findOne({
        where: { id: taskId },
        include: taskDetailIncludes(),
    });
}

function getTaskForUser(taskId, userId) {
    return db.Task.findOne({
        where: { id: taskId, userId },
        include: taskDetailIncludes(),
    });
}

function deleteTask(taskId) {
    return db.Task.destroy({
        where: { id: taskId }
    });    
}

function removeProjectIdFromTasks(projectId) {
    return db.Task.update(
        { projectId: null }, // Set projectId to null
        { where: { projectId } } // Find all tasks with this projectId
    );
}

function findTaskByDate(recurrenceRuleId, dueDate) {
    return db.Task.findOne({
        where: {
            recurrenceRuleId: recurrenceRuleId,
            dueDate: dueDate
        }
    });
}

function getTasksByRecurrenceRuleId(ruleId, userTimezone) {
    const today = moment.tz(userTimezone).startOf('day').toDate();
    // console.log(userTimezone)
    // console.log(today)
    return db.Task.findAll({
        where: {
            recurrenceRuleId: ruleId,
            dueDate: {
                [db.Sequelize.Op.gte]: today
            }
        }
    })
}

function deleteTasksByRuleId(ruleId, date) {
    const whereClause = {
        recurrenceRuleId: ruleId
    };
    if (date) {
        whereClause.dueDate = {
            [db.Sequelize.Op.gte]: date
        };
    }
    return db.Task.destroy({
        where: whereClause
    });
}

module.exports = {
    getTasks,
    getTasksForSync,
    createTask,
    createTasks,
    getTask,
    getTaskForUser,
    updateTask,
    deleteTask,
    archiveCompletedTasks,
    removeProjectIdFromTasks,
    findTaskByDate,
    getTasksByRecurrenceRuleId,
    deleteTasksByRuleId
}