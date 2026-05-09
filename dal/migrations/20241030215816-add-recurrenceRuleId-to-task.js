'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Tasks', 'recurrenceRuleId', {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
            model: 'RecurringTaskRules',
            key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
    });
  },

  async down (queryInterface, Sequelize) {
    
    await queryInterface.removeColumn('Tasks', 'recurrenceRuleId');
  }
};
