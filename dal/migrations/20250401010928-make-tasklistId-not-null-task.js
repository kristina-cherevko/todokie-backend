'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Tasks', 'tasklistId', {
            allowNull: false, // Make tasklistId NOT NULL
            type: Sequelize.UUID,
            references: { model: 'Tasklists', key: 'id' },
            onDelete: 'cascade'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Tasks', 'tasklistId', {
            allowNull: true, // Revert tasklistId to allow null
            type: Sequelize.UUID,
            references: { model: 'Tasklists', key: 'id' },
            onDelete: 'cascade'
        });
    }
};
