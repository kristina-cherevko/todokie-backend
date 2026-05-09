'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Tasks', 'when', {
            type: Sequelize.ENUM('recurring', 'today', 'tomorrow', 'this_week', 'next_week', 'someday', 'done'),
            allowNull: true // Allowing this field to be nullable
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Tasks', 'when', {
            type: Sequelize.ENUM('recurring', 'today', 'tomorrow', 'this_week', 'next_week', 'someday', 'done'),
            allowNull: false, // Reverting back to not nullable
            defaultValue: 'someday'
        });
    }
};
