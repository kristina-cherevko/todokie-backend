'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // await queryInterface.sequelize.query(`
        //     CREATE TYPE "enum_Tasks_when" AS ENUM (
        //         'recurring', 'today', 'tomorrow', 'this_week',
        //         'next_week', 'someday', 'done'
        //     );
        // `);
        await queryInterface.createTable('Tasks', {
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
            notes: {
                type: Sequelize.TEXT,
                allowNull: true
            },
            projectId: {
                allowNull: true,
                type: Sequelize.UUID,
                references: { model: 'Projects', key: 'id' }
            },
            tasklistId: {
                allowNull: false,
                type: Sequelize.UUID,
                references: { model: 'Tasklists', key: 'id' }
            },
            userId: {
                allowNull: false,
                type: Sequelize.UUID,
                references: { model: 'Users', key: 'id' }
            },
            dueDate: {
                type: Sequelize.DATE,
                allowNull: true
            },
            status: {
                type: Sequelize.ENUM('open', 'in_progress', 'done'),
                defaultValue: 'open'
            },
            when: {
                type: Sequelize.ENUM('recurring', 'today', 'tomorrow', 'this_week', 'next_week', 'someday', 'done'),
                allowNull: true
            },
            color: {
                type: Sequelize.STRING,
            },
            recurrenceRuleId: {
                type: Sequelize.UUID,
                allowNull: true,
                references: { model: 'RecurringTaskRules', key: 'id' }
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('Tasks');
    }
};