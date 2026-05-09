'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('ChecklistItems', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true,
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            isCompleted: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            userId: {
                allowNull: false,
                type: Sequelize.UUID,
                references: { model: 'Users', key: 'id' },
                onDelete: 'CASCADE'
            },
            taskId: {
                allowNull: false,
                type: Sequelize.UUID,
                references: { model: 'Tasks', key: 'id' },
                onDelete: 'CASCADE'
            },
            recurrenceRuleId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: { model: 'RecurringTaskRules', key: 'id' }
            },
            createdAt: {
                allowNull: false,
                type: Sequelize.DATE
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE
            }
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('Checklists');
    }
};