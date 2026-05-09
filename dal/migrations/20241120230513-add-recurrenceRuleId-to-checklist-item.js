'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('ChecklistItems', 'recurrenceRuleId', {
            type: Sequelize.UUID,
            allowNull: true,
            references: {
                model: 'RecurringTaskRules',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
        });
        await queryInterface.changeColumn('ChecklistItems', 'taskId', {
            type: Sequelize.UUID,
            allowNull: true, // Allow null values
            references: {
                model: 'Tasks',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL'
        });
    },

    async down(queryInterface, Sequelize) {
        // Revert taskId column to NOT NULL
        await queryInterface.changeColumn('ChecklistItems', 'taskId', {
            type: Sequelize.UUID,
            allowNull: false, // Revert to not allowing null
            references: {
                model: 'Tasks',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE'
        });

        await queryInterface.removeColumn('ChecklistItems', 'recurrenceRuleId');
    }
};
