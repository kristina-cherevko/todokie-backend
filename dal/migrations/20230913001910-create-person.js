'use strict';
module.exports = {
    async up(queryInterface, Sequelize) {
        return queryInterface.createTable('People', {
            id: {
                type: Sequelize.UUID,
                allowNull: false,
                primaryKey: true,
                defaultValue: Sequelize.UUIDV4,
            },
            firstName: {
                // allowNull: false,
                type: Sequelize.STRING
            },
            lastName: {
                // allowNull: false,
                type: Sequelize.STRING
            },
            middleName: {
                type: Sequelize.STRING
            },
            phone: {
                type: Sequelize.STRING
            },
            email: {
                type: Sequelize.STRING
            },
            birthday: {
                type: Sequelize.DATEONLY
            },
            sex: {
                type: Sequelize.ENUM,
                values: ['Female', 'Male']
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
            },
            deletedAt: {
                type: Sequelize.DATE
            },
        });
    },
    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('People');
    }
};