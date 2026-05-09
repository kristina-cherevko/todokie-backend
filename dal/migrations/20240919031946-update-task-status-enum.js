'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // await queryInterface.sequelize.query(`
    //     DO $$ BEGIN
    //       ALTER TYPE "enum_Tasks_status" RENAME TO "enum_Tasks_status_old";
    //       CREATE TYPE "enum_Tasks_status" AS ENUM('open', 'in_progress', 'done');
    //       ALTER TABLE "Tasks" ALTER COLUMN "status" TYPE "enum_Tasks_status" USING "status"::text::"enum_Tasks_status";
    //       DROP TYPE "enum_Tasks_status_old";
    //     END $$;
    //   `);
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
