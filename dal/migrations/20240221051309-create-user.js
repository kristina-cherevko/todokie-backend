'use strict';
module.exports = {
    up: function (queryInterface, Sequelize) {
        return queryInterface.createTable('Users', {
            id: {
                allowNull: false,
                primaryKey: true,
                type: Sequelize.UUID,
                defaultValue: Sequelize.UUIDV4
            },
            username: {
                type: Sequelize.STRING,
                allowNull: false
            },
            personId: {
                type: Sequelize.UUID,
                allowNull: false,
                references: { model: 'People', key: 'id' }
            },
            password: {
                type: Sequelize.STRING
            },
            passwordSalt: {
                type: Sequelize.STRING
            },
            lastLoginDate: Sequelize.DATE,
            lastLoginEndpoint: {
                type: Sequelize.ENUM,
                values: ['app', 'web']
            },
            system_admin: Sequelize.BOOLEAN, //TODO: remove from queries
            status: {
                type: Sequelize.ENUM,
                values: ['active', 'not_confirmed', 'disabled'],
                allowNull: false,
                defaultValue: 'active'
            },

            createdAt: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('NOW()')
            },
            updatedAt: {
                allowNull: false,
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('NOW()')
            }
        });
    },
    down: function (queryInterface, Sequelize) {
        return queryInterface.dropTable('Users');
    }
};