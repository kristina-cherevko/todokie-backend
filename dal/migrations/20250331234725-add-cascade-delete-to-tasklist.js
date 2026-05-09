'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // First, remove the existing foreign key constraints for tasklistId in Tasks and Projects
    await queryInterface.removeConstraint('Tasks', 'Tasks_tasklistId_fkey'); // Replace with actual constraint name if necessary
    await queryInterface.removeConstraint('Projects', 'Projects_tasklistId_fkey'); // Replace with actual constraint name if necessary

    // Add the foreign key constraint with ON DELETE CASCADE for Tasks
    await queryInterface.addConstraint('Tasks', {
      fields: ['tasklistId'],
      type: 'foreign key',
      name: 'Tasks_tasklistId_fkey', // The name of the constraint
      references: {
        table: 'Tasklists',
        field: 'id',
      },
      onDelete: 'cascade', // This ensures that when a Tasklist is deleted, its tasks are deleted as well
    });

    // Add the foreign key constraint with ON DELETE CASCADE for Projects
    await queryInterface.addConstraint('Projects', {
      fields: ['tasklistId'],
      type: 'foreign key',
      name: 'Projects_tasklistId_fkey', // The name of the constraint
      references: {
        table: 'Tasklists',
        field: 'id',
      },
      onDelete: 'cascade', // When Tasklist is deleted, associated Projects will also be deleted
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Rollback - Remove the cascading delete and revert to previous behavior (e.g., SET NULL)
    await queryInterface.removeConstraint('Tasks', 'Tasks_tasklistId_fkey');
    await queryInterface.addConstraint('Tasks', {
      fields: ['tasklistId'],
      type: 'foreign key',
      name: 'Tasks_tasklistId_fkey',
      references: {
        table: 'Tasklists',
        field: 'id',
      },
      onDelete: 'SET NULL', // Or 'NO ACTION' if that was the previous behavior
    });

    // Remove the cascading delete and revert the foreign key constraint for Projects
    await queryInterface.removeConstraint('Projects', 'Projects_tasklistId_fkey');
    await queryInterface.addConstraint('Projects', {
      fields: ['tasklistId'],
      type: 'foreign key',
      name: 'Projects_tasklistId_fkey',
      references: {
        table: 'Tasklists',
        field: 'id',
      },
      onDelete: 'SET NULL', // Or 'NO ACTION' depending on previous behavior
    });
  },
};
