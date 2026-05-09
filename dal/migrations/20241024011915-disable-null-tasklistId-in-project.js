'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Projects', 'tasklistId', {
            type: Sequelize.UUID,
            allowNull: false,  // Allow null values
            // references: {
            //     model: 'Tasklists',
            //     key: 'id'
            // }
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Projects', 'tasklistId', {
            type: Sequelize.UUID,
            allowNull: true,  // Revert back to not allowing null values
            // references: {
            //     model: 'Tasklists',
            //     key: 'id'
            // }
        });
    }
};
