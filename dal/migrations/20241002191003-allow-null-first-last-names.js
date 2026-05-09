'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.changeColumn('People', 'firstName', {
            type: Sequelize.STRING,
            allowNull: true, // Set to true to allow null values
        });

        await queryInterface.changeColumn('People', 'lastName', {
            type: Sequelize.STRING,
            allowNull: true, // Set to true to allow null values
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.changeColumn('People', 'firstName', {
            type: Sequelize.STRING,
            allowNull: false, // Revert back to not null if rolling back
        });

        await queryInterface.changeColumn('People', 'lastName', {
            type: Sequelize.STRING,
            allowNull: false, // Revert back to not null if rolling back
        });
    }
};
