'use strict';

module.exports = (sequelize, DataTypes) => {
    const Task = sequelize.define('Task', {
        id: {
            allowNull: false,
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        projectId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: { model: 'Projects', key: 'id' }
        },
        tasklistId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: { model: 'Tasklists', key: 'id' }
        },
        userId: {
            allowNull: false,
            type: DataTypes.UUID,
            references: { model: 'Users', key: 'id' }
        },
        dueDate: {
            type: DataTypes.DATE,
            allowNull: true
        },
        status: DataTypes.ENUM('open', 'in_progress', 'done'),
        when: DataTypes.ENUM('recurring', 'today', 'tomorrow', 'this_week', 'next_week', 'someday', 'done'),
        color: {
            type: DataTypes.STRING,
        },
        recurrenceRuleId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: { model: 'RecurringTaskRules', key: 'id' }
        },
        parentId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: { model: 'Tasks', key: 'id' },
        },
        tasklistOrder: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        dayOrder: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
        completedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
        deletedAt: {
            type: DataTypes.DATE,
            allowNull: true,
        },
    }, {
        paranoid: true,
    });
    Task.associate = function (models) {
        Task.belongsTo(models.RecurringTaskRule, { as: 'recurrenceRule', foreignKey: 'recurrenceRuleId' });
        Task.belongsTo(models.Project, { as: 'project', foreignKey: 'projectId' });
        Task.belongsTo(models.Tasklist, { as: 'tasklist', foreignKey: 'tasklistId', onDelete: 'cascade' });
        Task.belongsTo(models.User, { as: 'user', foreignKey: 'userId', foreignKeyConstraint: true });
        Task.hasMany(models.ChecklistItem, { as: 'checklistItems', foreignKey: 'taskId', onDelete: 'cascade', hooks: true });
        Task.belongsTo(models.Task, { as: 'parent', foreignKey: 'parentId', onDelete: 'SET NULL' });
        Task.hasMany(models.Task, { as: 'children', foreignKey: 'parentId' });
    };

    return Task;
};