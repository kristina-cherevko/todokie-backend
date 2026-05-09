'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Tasks', 'reccurrenceEnd');
    await queryInterface.removeColumn('Tasks', 'isRepeated');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn('Tasks', 'startingFrom', {
        type: Sequelize.DATE,
        allowNull: true
    });
    await queryInterface.addColumn('Tasks', 'recurrenceEnd', {
        type: Sequelize.DATE,
        allowNull: true
    });
    await queryInterface.addColumn('Tasks', 'isRepeated', {
        type: Sequelize.BOOLEAN,
        defaultValue: false
    });
  }
};
