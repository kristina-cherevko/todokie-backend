const taskRepository = require('../dal/repositories/task.repository')
const recurringTaskRuleRepository = require('../dal/repositories/recurring-task-rule.repository');
const checklistItemRepository = require('../dal/repositories/checklist-item.repository');
const moment = require('moment');

function applyCompletedAtFromStatus(task, taskFields) {
    if (!Object.prototype.hasOwnProperty.call(taskFields, 'status')) {
        return taskFields;
    }
    const prev = task.status;
    const next = taskFields.status;
    if (prev === next) {
        return taskFields;
    }
    if (next === 'done') {
        return { ...taskFields, completedAt: taskFields.completedAt ?? new Date() };
    }
    if (prev === 'done' && next !== 'done') {
        return { ...taskFields, completedAt: null };
    }
    return taskFields;
}

async function getTasksForSync(userId, updatedSince) {
    return taskRepository.getTasksForSync(userId, updatedSince);
}

async function getTasks(userId, query) {
    const today = moment.tz(query.timezone).startOf('day');
    const showOverdue = query.showOverdue;
    const recurringTaskRules = await recurringTaskRuleRepository.getRecurringTaskRulesByUserId(userId);
    // console.log(recurringTaskRules)
    for (const rule of recurringTaskRules) {
        const instances = await taskRepository.getTasksByRecurrenceRuleId(rule.id, query.timezone);
       
        if (instances.length <= 1) { // Half of the initial 10 instances
            const taskData = {
                name: rule.name,
                notes: rule.notes, // Use an empty string if notes are missing
                color: rule.color, // Use a default color if none is specified
                when: 'recurring',
                projectId: rule.projectId,
                tasklistId: rule.tasklistId,
                userId: rule.userId,
                recurrenceRuleId: rule.id
            };

            await generateInstances(rule, taskData, query.timezone);
        }
    }

    const tasks = await taskRepository.getTasks(userId, query);
    return tasks.filter(task => isTaskDueTodayOrOverdue(task, today, query.timezone, showOverdue));
    // return tasks
}

function isTaskDueTodayOrOverdue(task, today, timezone, showOverdue) {
    const dueDate = moment.tz(task.dueDate, timezone);
    return (task.recurrenceRule || task.when === 'recurring') ? (dueDate.isSame(today, 'day') || (showOverdue && task.status === 'open')) : true;
}

async function createTask(taskInfo, userId) {
    // console.log(taskInfo)
    const userTimezone = taskInfo.timezone;
    taskInfo.userId = userId;
    const { recurrenceRule, checklistItems, ...taskData } = taskInfo;
    if (taskData.status === 'done' && taskData.completedAt == null) {
        taskData.completedAt = new Date();
    }
    if (recurrenceRule) {
        const created = await createRecurringTask(recurrenceRule, taskData, userId, userTimezone);
        return taskRepository.getTask(created.id);
    }

    const created = await taskRepository.createTask(taskData);
    return taskRepository.getTask(created.id);
}

async function createRecurringTask(recurrenceRule, taskData, userId, userTimezone) {
    const { recurrenceStart, recurrenceEnd } = prepareRecurrenceDates(recurrenceRule, userTimezone);
    const recurringTaskRule = await recurringTaskRuleRepository.createRecurringTaskRule({
        ...taskData,
        userId,
        recurrenceStart,
        recurrenceEnd,
        ...recurrenceRule
    });

    const firstInstance = await taskRepository.createTask({
        ...taskData,
        recurrenceRuleId: recurringTaskRule.id,
        dueDate: taskData.dueDate,
    });

    await generateInstances(recurringTaskRule, taskData, userTimezone);
    return firstInstance;
}

function prepareRecurrenceDates(recurrenceRule, userTimezone) {
    return {
        recurrenceStart: moment.tz(recurrenceRule.recurrenceStart, userTimezone).toDate(),
        recurrenceEnd: recurrenceRule.recurrenceEnd ? moment.tz(recurrenceRule.recurrenceEnd, userTimezone).toDate() : null,
    };
}

async function generateInstances(rule, taskData, userTimezone) {
    // console.log(taskData)
    console.log("generating additional instances of recurring task ", taskData.name);
    if (!rule) {
        console.error(`Recurring task rule with ID ${rule.id} not found.`);
        return;
    }
    const existingTasks = await taskRepository.getTasksByRecurrenceRuleId(rule.id, userTimezone);
    const today = moment.tz(userTimezone).startOf('day').utc();  // Ensure 'today' is in UTC
    const tasksNeeded = Math.max(0, 2 - existingTasks.length);

    // Ensure lastTaskDueDate is a valid moment object and convert to UTC for comparison
    let lastTaskDueDate = existingTasks.length > 0 ?
        moment.tz(existingTasks[existingTasks.length - 1].dueDate, userTimezone).utc() :  // Convert to UTC
        (taskData.dueDate ? moment.tz(taskData.dueDate, userTimezone).utc() : moment.tz(rule.recurrenceStart, userTimezone).utc());
    // const rule = await recurringTaskRuleRepository.getRecurringTaskRule(ruleId);
    // console.log(existingTasks.length)
    console.log(`lastTaskDueDate:`, lastTaskDueDate);
    console.log(`lastTaskDueDate is valid:`, lastTaskDueDate.isValid());

    while (moment(lastTaskDueDate).isBefore(moment(today))) {
        lastTaskDueDate = calculateNextDueDate(lastTaskDueDate, rule, userTimezone);
    }

    // if (await taskRepository.findTaskByDate(rule.id, lastTaskDueDate)) {
    //     console.log(`Task already exists for the due date: ${lastTaskDueDate}`);
    //     return;
    // }

    // // Generate a single task
    // const newTask = {
    //     ...taskData,
    //     dueDate: moment(lastTaskDueDate),
    //     recurrenceRuleId: rule.id,
    // };
    // console.log(`Creating a new task with due date: ${lastTaskDueDate}`);
    // await taskRepository.createTask(newTask);

    const newTasks = [];
    for (let i = 0; i < tasksNeeded; i++) {
        console.log(lastTaskDueDate)
        if (!await taskRepository.findTaskByDate(rule.id, lastTaskDueDate)) {
            newTasks.push({
                ...taskData,
                dueDate: moment(lastTaskDueDate).clone(),
                recurrenceRuleId: rule.id,
            });
        }
        const nextDueDate = calculateNextDueDate(lastTaskDueDate, rule, userTimezone);
        if (rule.recurrenceEnd && nextDueDate > rule.recurrenceEnd) break;

        lastTaskDueDate = nextDueDate;
        console.log(`Creating a new task with due date: ${lastTaskDueDate}`);
    }
    console.log(newTasks)
    if (newTasks.length > 0) {
        await taskRepository.createTasks(newTasks); // Use batch creation
    }
}

function calculateNextDueDate(dueDate, rule, userTimezone) {
    const date = moment.tz(dueDate, userTimezone);
    const interval = rule.interval || 1;
    switch (rule.frequency) {
        case 'daily':
            date.add(interval, 'days');
            break;
        case 'weekly':
            if (rule.daysOfWeek && rule.daysOfWeek.length > 0) {
                // Sort daysOfWeek to ensure the order is correct
                const sortedDaysOfWeek = rule.daysOfWeek.slice().sort((a, b) => a - b);
                let currentDay = date.day();

                // Find the next occurrence day
                let nextDayIndex = sortedDaysOfWeek.find(day => day > currentDay);

                if (nextDayIndex === undefined) {
                    // No days left in the current week; move to the next interval week and select the first day
                    date.add(interval, 'weeks').day(sortedDaysOfWeek[0]);
                } else {
                    // Move to the next closest day in the same week
                    date.day(nextDayIndex);
                }
            } else {
                // Default behavior if no daysOfWeek are defined
                date.add(interval, 'weeks');
            }
            break;
        case 'monthly':
            calculateMonthlyDueDate(date, rule);
            break;
        case 'yearly':
            calculateYearlyDueDate(date, rule);
            break;
    }
    return date.toDate();
}

function calculateMonthlyDueDate(date, rule) {
    if (rule.daysOfMonth) {
        const nextDay = rule.daysOfMonth.find(day => date.date() < day);
        date.date(nextDay ? nextDay : rule.daysOfMonth[0]);
        if (!nextDay) {
            date.add(rule.interval, 'months');
        }
    } else {
        date.add(rule.interval, 'months');
    }
}

function calculateYearlyDueDate(date, rule) {
    if (rule.monthsOfYear && rule.daysOfMonth) {
        for (const month of rule.monthsOfYear) {
            for (const day of rule.daysOfMonth) {
                const nextDate = moment(date).month(month - 1).date(day);
                if (nextDate.isAfter(date)) {
                    date.month(month - 1).date(day);
                    return;
                }
            }
        }
        date.add(1, 'year').month(rule.monthsOfYear[0] - 1).date(rule.daysOfMonth[0]);
    } else {
        date.add(1, 'year');
    }
}

async function getTask(id) {
    return taskRepository.getTask(id)
}

async function deleteTask(id, query) {
    let task = await taskRepository.getTask(id);
    if (!task) {
        return false;
    }
    await checklistItemRepository.deleteChecklistItemsByTaskId(id);
    if (query.deleteRule && task.recurrenceRuleId) {
        console.log("deleting rule")
        await checklistItemRepository.deleteChecklistItemsByRuleId(task.recurrenceRuleId);
        await taskRepository.deleteTasksByRuleId(task.recurrenceRuleId, moment.tz(query.timezone));
        // Delete the recurring task rule
        await recurringTaskRuleRepository.deleteRecurringTaskRule(task.recurrenceRuleId);
    }
    // Delete the task
    await taskRepository.deleteTask(id);
    return true;
}

async function updateTask(id, taskInfo, query, userId) {
    taskInfo.userId = userId;
    const { recurrenceRule, checklistItems, ...taskFields } = taskInfo;
    let task = await taskRepository.getTask(id);
    if (!task) {
        throw new Error('Task not found');
    }
    const mergedFields = applyCompletedAtFromStatus(task, taskFields);
    let updatedTask = await task.update(mergedFields);
    let updatedChecklistItems = [];

    
    // console.log(taskInfo)
    // Now handle the recurrence rule logic
    if (query && query.updateRule && taskInfo.recurrenceRule) {
        await taskRepository.deleteTasksByRuleId(taskInfo.recurrenceRule.id, moment.tz(query.timezone));
        const updatedRule = {
            ...taskInfo.recurrenceRule,  // Fields from taskInfo.recurrenceRule
            // Optionally include fields from taskInfo (e.g., notes, name, etc.) if they should affect the rule
            name: taskInfo.name,
            notes: taskInfo.notes,
            color: taskInfo.color,
            projectId: taskInfo.projectId,
            tasklistId: taskInfo.tasklistId,
            // Any other fields to include or override based on your needs
        };
        await recurringTaskRuleRepository.updateRecurringTaskRule(taskInfo.recurrenceRule.id, updatedRule);

        await generateInstances(taskInfo.recurrenceRule, taskInfo, query.timezone);
        const recurringTasks = await taskRepository.getTasksByRecurrenceRuleId(taskInfo.recurrenceRule.id);

        // For each recurring task, add its own checklist items
        for (const recurringTask of recurringTasks) {
            if (taskInfo.checklistItems) {
                for (const item of taskInfo.checklistItems) {
                    const newItem = await checklistItemRepository.createChecklistItem({
                        ...item,
                        taskId: recurringTask.id,  // Assign checklist items to their corresponding task instance
                        recurrenceRuleId: taskInfo.recurrenceRule.id, // Link to the recurrence rule
                        userId: userId
                    });
                    updatedChecklistItems.push(newItem); // Add new items for recurring tasks
                }
            }
            
        }
    } else {
        if (taskInfo.checklistItems && Array.isArray(taskInfo.checklistItems)) {
            const checklistItemIds = taskInfo.checklistItems.map(item => item.id).filter(Boolean); // Get all valid item IDs
    
            // Fetch all existing checklist items for this task
            const existingChecklistItems = await checklistItemRepository.getChecklistItemsByTaskId(id);
    
            // Delete checklist items that are not in the provided checklistItem array
            for (const existingItem of existingChecklistItems) {
                if (!checklistItemIds.includes(existingItem.id)) {
                    await existingItem.destroy(); // Delete the item if not present in the new checklistItems array
                }
            }
    
            // Update or create checklist items
            for (const item of taskInfo.checklistItems) {
                if (item.id) {
                    const existingItem = await checklistItemRepository.getChecklistItem(item.id);
                    if (existingItem) {
                        await existingItem.update(item);
                        updatedChecklistItems.push(item); // Add updated item to the list
                    } else {
                        console.log(`Checklist item with id ${item.id} not found`);
                    }
                } else {
                    const newItem = await checklistItemRepository.createChecklistItem({
                        ...item,
                        taskId: id,
                        userId: userId
                    });
                    updatedChecklistItems.push(newItem); // Add newly created item to the list
                }
            }
        }
    }

    const fresh = await taskRepository.getTask(id);

    return {
        updatedTask: fresh,
        checklistItems: updatedChecklistItems
    };
}

async function archiveCompleted(userId) {
    return taskRepository.archiveCompletedTasks(userId)
}

module.exports = {
    getTasks,
    getTasksForSync,
    getTask,
    createTask,
    updateTask,
    deleteTask,
    archiveCompleted
}