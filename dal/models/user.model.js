'use strict';
const _ = require('underscore');
module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        id: {
            allowNull: false,
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4
        },
        username: DataTypes.STRING,
        personId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: { model: 'People', referencesKey: 'id' }
        },
        password: DataTypes.STRING,
        passwordSalt: DataTypes.STRING,
        lastLoginDate: DataTypes.DATE,
        lastLoginEndpoint: {
            type: DataTypes.ENUM,
            values: ['app', 'web']
        },
        system_admin: DataTypes.BOOLEAN, //TODO: remove from queries
        status: {
            type: DataTypes.ENUM,
            values: ['active', 'not_confirmed', 'disabled'],
            allowNull: false,
            defaultValue: 'active'
        }
    });

    User.associate = function (models) {
        User.hasMany(models.UserToken, { as: 'tokens', foreignKey: 'userId', foreignKeyConstraint: true });
        User.hasMany(models.Task, { as: 'tasks', foreignKey: 'userId', foreignKeyConstraint: true });
        User.hasMany(models.Project, { as: 'projects', foreignKey: 'userId', foreignKeyConstraint: true });
        User.hasMany(models.Tasklist, { as: 'tasklists', foreignKey: 'userId', foreignKeyConstraint: true });
        User.belongsTo(models.Person, { as: 'person', foreignKey: 'personId', foreignKeyConstraint: true });
    };

    User.prototype.toJSON = function () {
        const privateAttributes = ['password', 'passwordSalt', 'system_admin'];
        return _.omit(this.dataValues, privateAttributes);
    };

    return User;
};