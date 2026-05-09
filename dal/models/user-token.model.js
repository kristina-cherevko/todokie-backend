'use strict';
module.exports = (sequelize, DataTypes) => {
    const UserToken = sequelize.define('UserToken', {
        type: {
            allowNull: false,
            type: DataTypes.ENUM,
            values: ['passwordLink', 'refreshToken', 'accountConfirmation']
        },
        token: {
            allowNull: false,
            type: DataTypes.STRING
        },
        expiresOn: {
            type: DataTypes.DATE
        },
        userId: {
            allowNull: false,
            type: DataTypes.UUID,
            references: { model: 'Users', key: 'id' }
        },
        revoked: {
            allowNull: false,
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        usedCount: {
            allowNull: false,
            type: DataTypes.INTEGER
        }
    });
    UserToken.associate = function (models) {
        UserToken.belongsTo(models.User, {as: 'user', foreignKey: 'userId', foreignKeyConstraint: true});
    };
    return UserToken;
};