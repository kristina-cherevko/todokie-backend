// models/RecurringRule.js
'use strict';

module.exports = (sequelize, DataTypes) => {
    const RecurringTaskRule = sequelize.define('RecurringTaskRule', {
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
            allowNull: true,
            references: { model: 'Tasklists', key: 'id' }
        },
        userId: {
            allowNull: false,
            type: DataTypes.UUID,
            references: { model: 'Users', key: 'id' }
        },
        frequency: {
            type: DataTypes.ENUM('daily', 'weekly', 'monthly', 'yearly'),
            allowNull: false
        },
        isCustom: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false // Adjust as needed based on your logic
        },
        interval: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        },
        daysOfWeek: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: true
        },
        daysOfMonth: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: true // Only used for monthly patterns
        },
        monthsOfYear: {
            type: DataTypes.ARRAY(DataTypes.INTEGER),
            allowNull: true // Only used for yearly patterns
        },
        recurrenceStart: {
            type: DataTypes.DATE,
            allowNull: false
        },
        recurrenceEnd: {
            type: DataTypes.DATE,
            allowNull: true
        },
        color: {
            type: DataTypes.STRING,
            allowNull: true
        },
    });

    RecurringTaskRule.associate = function (models) {
        RecurringTaskRule.hasMany(models.Task, { as: 'tasks', foreignKey: 'recurrenceRuleId' });
        RecurringTaskRule.hasMany(models.ChecklistItem, { as: 'checklistItems', foreignKey: 'recurrenceRuleId' });
    };

    return RecurringTaskRule;
};
