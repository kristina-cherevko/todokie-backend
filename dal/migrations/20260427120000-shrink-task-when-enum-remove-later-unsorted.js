'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface) {
        const [rows] = await queryInterface.sequelize.query(`
            SELECT 1 AS x FROM pg_enum e
            JOIN pg_type t ON e.enumtypid = t.oid
            WHERE t.typname = 'enum_Tasks_when' AND e.enumlabel IN ('later', 'unsorted')
            LIMIT 1;
        `);
        if (!rows.length) {
            return;
        }

        await queryInterface.sequelize.query(`
            UPDATE "Tasks" SET "when" = 'someday' WHERE "when"::text IN ('later', 'unsorted');
        `);

        await queryInterface.sequelize.query(`
            ALTER TYPE "enum_Tasks_when" RENAME TO "enum_Tasks_when_old";
        `);

        await queryInterface.sequelize.query(`
            CREATE TYPE "enum_Tasks_when" AS ENUM (
                'recurring', 'today', 'tomorrow', 'this_week', 'next_week', 'someday', 'done'
            );
        `);

        await queryInterface.sequelize.query(`
            ALTER TABLE "Tasks" ALTER COLUMN "when" TYPE "enum_Tasks_when" USING ("when"::text::"enum_Tasks_when");
        `);

        await queryInterface.sequelize.query(`
            DROP TYPE "enum_Tasks_when_old";
        `);
    },

    async down(queryInterface) {
        const [rows] = await queryInterface.sequelize.query(`
            SELECT 1 AS x FROM pg_enum e
            JOIN pg_type t ON e.enumtypid = t.oid
            WHERE t.typname = 'enum_Tasks_when' AND e.enumlabel = 'later'
            LIMIT 1;
        `);
        if (rows.length) {
            return;
        }

        await queryInterface.sequelize.query(`
            ALTER TYPE "enum_Tasks_when" RENAME TO "enum_Tasks_when_new";
        `);

        await queryInterface.sequelize.query(`
            CREATE TYPE "enum_Tasks_when" AS ENUM (
                'recurring', 'today', 'tomorrow', 'this_week', 'next_week',
                'later', 'someday', 'unsorted', 'done'
            );
        `);

        await queryInterface.sequelize.query(`
            ALTER TABLE "Tasks" ALTER COLUMN "when" TYPE "enum_Tasks_when" USING ("when"::text::"enum_Tasks_when");
        `);

        await queryInterface.sequelize.query(`
            DROP TYPE "enum_Tasks_when_new";
        `);
    },
};
