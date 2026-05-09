'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Tasks', 'isCompleted')
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn('Tasks', 'isCompleted', {
        type: Sequelize.BOOLEAN,
        defaultValue: false
    })
  }
};
