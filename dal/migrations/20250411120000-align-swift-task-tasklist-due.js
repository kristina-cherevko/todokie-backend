'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('Tasks', 'parentId', {
            type: Sequelize.UUID,
            allowNull: true,
            references: { model: 'Tasks', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'SET NULL',
        });

        await queryInterface.addColumn('Tasks', 'tasklistOrder', {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0,
        });

        await queryInterface.addColumn('Tasks', 'dayOrder', {
            type: Sequelize.INTEGER,
            allowNull: false,
            defaultValue: 0,
        });

        await queryInterface.addColumn('Tasks', 'completedAt', {
            type: Sequelize.DATE,
            allowNull: true,
        });

        await queryInterface.sequelize.query(`
            UPDATE "Tasks"
            SET "completedAt" = "updatedAt"
            WHERE "status" = 'done' AND "completedAt" IS NULL;
        `);

        await queryInterface.addColumn('Tasklists', 'isShared', {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        });

    },

    async down(queryInterface, Sequelize) {
        // Use IF EXISTS so undo works after partial failures or older/patched schemas.
        await queryInterface.sequelize.query('DROP TABLE IF EXISTS "Dues";');

        await queryInterface.sequelize.query(`
            ALTER TABLE "Tasklists" DROP COLUMN IF EXISTS "isShared";
        `);

        await queryInterface.sequelize.query(`
            ALTER TABLE "Tasks" DROP COLUMN IF EXISTS "completedAt";
        `);

        // Legacy `up` added taskOrder / projectOrder / dayOrder; current adds tasklistOrder / dayOrder.
        await queryInterface.sequelize.query(`
            ALTER TABLE "Tasks" DROP COLUMN IF EXISTS "dayOrder";
            ALTER TABLE "Tasks" DROP COLUMN IF EXISTS "tasklistOrder";
            ALTER TABLE "Tasks" DROP COLUMN IF EXISTS "projectOrder";
            ALTER TABLE "Tasks" DROP COLUMN IF EXISTS "taskOrder";
        `);

        await queryInterface.sequelize.query(`
            ALTER TABLE "Tasks" DROP COLUMN IF EXISTS "parentId";
        `);
    },
};
