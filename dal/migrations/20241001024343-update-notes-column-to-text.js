'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Tasks', 'notes', {
            type: Sequelize.TEXT,
            allowNull: true
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn('Tasks', 'notes', {
            type: Sequelize.STRING,
            allowNull: true
        });
    }
};
