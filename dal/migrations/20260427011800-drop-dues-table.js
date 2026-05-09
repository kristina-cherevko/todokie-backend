'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface) {
        await queryInterface.sequelize.query('DROP TABLE IF EXISTS "Dues";');
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.createTable('Dues', {
            id: {
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4,
                allowNull: false,
                primaryKey: true,
            },
            taskId: {
                type: Sequelize.UUID,
                allowNull: false,
                unique: true,
                references: { model: 'Tasks', key: 'id' },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE',
            },
            date: {
                type: Sequelize.DATEONLY,
                allowNull: true,
            },
            isRecurring: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
            datetime: {
                type: Sequelize.DATE,
                allowNull: true,
            },
            timezone: {
                type: Sequelize.STRING,
                allowNull: true,
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false,
            },
        });
    },
};
