'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    up: async (queryInterface, Sequelize) => {
      // Add the 'isCustom' boolean column
      await queryInterface.addColumn('RecurringTaskRules', 'isCustom', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false // Set a default value as needed
      });
    },
  
    down: async (queryInterface, Sequelize) => {
      // Remove the 'isCustom' column on rollback
      await queryInterface.removeColumn('RecurringTaskRules', 'isCustom');
    }
  };