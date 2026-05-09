'use strict';

module.exports = (sequelize, DataTypes) => {
    const Project = sequelize.define('Project', {
        id: {
            allowNull: false,
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4
        },
        name: {
            type: DataTypes.STRING,
            allowNull: true
        },
        notes: {
            type: DataTypes.STRING,
            allowNull: true
        },
        userId: {
            allowNull: false,
            type: DataTypes.UUID,
            references: { model: 'Users', key: 'id' }
        },
        tasklistId: {
            type: DataTypes.UUID,
            allowNull: false,
            references: { model: 'Tasklists', key: 'id' }
        },
        color: DataTypes.STRING,
    });
    Project.associate = function (models) {
        Project.hasMany(models.Task, { as: 'tasks', foreignKey: 'projectId', onDelete: 'CASCADE' });
        Project.belongsTo(models.User, {as: 'user', foreignKey: 'userId', foreignKeyConstraint: true});
        Project.belongsTo(models.Tasklist, { as: 'tasklist', foreignKey: 'tasklistId' });
    };
    return Project;
};