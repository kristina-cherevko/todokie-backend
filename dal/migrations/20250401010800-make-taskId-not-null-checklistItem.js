'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn('ChecklistItems', 'taskId', {
            allowNull: false, // Make taskId NOT NULL
            type: Sequelize.UUID,
            references: { model: 'Tasks', key: 'id' },
            onDelete: 'cascade'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn('ChecklistItems', 'taskId', {
            allowNull: true, // Revert taskId to allow null in case of rollback
            type: Sequelize.UUID,
            references: { model: 'Tasks', key: 'id' },
            onDelete: 'cascade'
        });
    }
};
