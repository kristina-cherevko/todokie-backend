'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.sequelize.query(`
            DO $$ BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_enum e
                    JOIN pg_type t ON t.oid = e.enumtypid
                    WHERE t.typname = 'enum_Tasks_when' AND e.enumlabel = 'recurring'
                ) THEN
                    ALTER TYPE "enum_Tasks_when" ADD VALUE 'recurring';
                END IF;
            END $$;
        `);
    },

    async down(queryInterface, Sequelize) {
        // It's not possible to drop a value from an enum in PostgreSQL.
        // Instead, you can create a new enum and drop the old one, but this can be complicated.
        // You may leave this down method empty or handle it according to your specific needs.
    }
};
