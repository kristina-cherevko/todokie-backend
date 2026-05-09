'use strict';

/** PostgreSQL: constraint already exists from create-checklist-item (taskId + CASCADE). */
async function constraintExists(sequelize, constraintName) {
    const [rows] = await sequelize.query(
        `SELECT 1 FROM pg_constraint WHERE conname = :constraintName`,
        { replacements: { constraintName } }
    );
    return rows.length > 0;
}

module.exports = {
    async up(queryInterface, Sequelize) {
        if (await constraintExists(queryInterface.sequelize, 'ChecklistItems_taskId_fkey')) {
            return;
        }
        await queryInterface.addConstraint('ChecklistItems', {
            fields: ['taskId'],
            type: 'foreign key',
            name: 'ChecklistItems_taskId_fkey',
            references: {
                table: 'Tasks',
                field: 'id',
            },
            onDelete: 'cascade',
        });
    },

    async down() {
        // FK is owned by create-checklist-item; do not drop here.
    },
};
