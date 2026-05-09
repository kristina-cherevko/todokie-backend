'use strict';
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('UserTokens', {
            id: {
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
                type: Sequelize.INTEGER
            },
            type: {
                allowNull: false,
                type: Sequelize.ENUM,
                values: ['passwordLink', 'refreshToken', 'accountConfirmation']
            },
            token: {
                allowNull: false,
                type: Sequelize.STRING
            },
            expiresOn: {
                type: Sequelize.DATE
            },
            userId: {
                allowNull: false,
                type: Sequelize.UUID,
                references: { model: 'Users', key: 'id' }
            },
            revoked: {
                allowNull: false,
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            usedCount: {
                allowNull: false,
                type: Sequelize.INTEGER
            },
            createdAt: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('NOW()'),
                allowNull: false
            },
            updatedAt: {
                type: Sequelize.DATE,
                defaultValue: Sequelize.literal('NOW()'),
                allowNull: false
            },
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('UserTokens');
    }
};

