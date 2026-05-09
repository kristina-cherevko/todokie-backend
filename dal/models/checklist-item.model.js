'use strict';

module.exports = (sequelize, DataTypes) => {
    const ChecklistItem = sequelize.define('ChecklistItem', {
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
        isCompleted: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        taskId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: { model: 'Tasks', key: 'id' }
        },
        recurrenceRuleId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: { model: 'RecurringTaskRules', key: 'id' }
        },
        userId: {
            allowNull: false,
            type: DataTypes.UUID,
            references: { model: 'Users', key: 'id' }
        },
    });
    ChecklistItem.associate = function (models) {
        ChecklistItem.belongsTo(models.Task, { as: 'task', foreignKey: 'taskId', onDelete: 'cascade' });
        ChecklistItem.belongsTo(models.RecurringTaskRule, { as: 'recurringRule', foreignKey: 'recurrenceRuleId' });
        ChecklistItem.belongsTo(models.User, { as: 'user', foreignKey: 'userId' });
    };

    return ChecklistItem;
};