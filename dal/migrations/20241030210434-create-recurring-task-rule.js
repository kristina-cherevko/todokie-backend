'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('RecurringTaskRules', {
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
                allowNull: true,
                type: Sequelize.UUID,
                references: { model: 'Tasklists', key: 'id' }
            },
            userId: {
                allowNull: false,
                type: Sequelize.UUID,
                references: { model: 'Users', key: 'id' }
            },
            frequency: {
                type: Sequelize.ENUM('daily', 'weekly', 'monthly', 'yearly'),
                allowNull: false
            },
            isCustom: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false // Adjust as needed based on your logic
            },
            interval: {
                type: Sequelize.INTEGER,
                allowNull: false,
                defaultValue: 1,
            },
            recurrenceStart: {
                type: Sequelize.DATE,
                allowNull: false
            },
            daysOfWeek: {
                type: Sequelize.ARRAY(Sequelize.INTEGER),
                allowNull: true
            },
            daysOfMonth: {
                type: Sequelize.ARRAY(Sequelize.INTEGER),
                allowNull: true // Only used for monthly patterns
            },
            monthsOfYear: {
                type: Sequelize.ARRAY(Sequelize.INTEGER),
                allowNull: true // Only used for yearly patterns
            },
            recurrenceEnd: {
                type: Sequelize.DATE,
                allowNull: true
            },
            color: {
                type: Sequelize.STRING,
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
        await queryInterface.dropTable('RecurringTaskRules');
    }
};