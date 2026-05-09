'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('RecurringTaskRules', 'interval', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1, // Setting a default value of 1 to preserve existing behavior
      });
    },
  
    down: async (queryInterface, Sequelize) => {
      await queryInterface.removeColumn('RecurringTaskRules', 'interval');
    }
};
