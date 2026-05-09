'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Projects', {
        id: {
            allowNull: false,
            primaryKey: true,
            type: Sequelize.UUID,
            defaultValue: Sequelize.UUIDV4
        },
        name: {
            type: Sequelize.STRING,
            allowNull: true
        },
        notes: {
            type: Sequelize.STRING,
            allowNull: true
        },
        userId: {
            allowNull: false,
            type: Sequelize.UUID,
            references: { model: 'Users', key: 'id' }
        },
        tasklistId: {
            type: Sequelize.UUID,
            allowNull: false,
            references: { model: 'Tasklists', key: 'id' }
        },
        color: Sequelize.STRING,
        createdAt: {
            allowNull: false,
            type: Sequelize.DATE
        },
        updatedAt: {
            allowNull: false,
            type: Sequelize.DATE
        }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Projects');
  }
};