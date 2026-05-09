'use strict';
module.exports = (sequelize, DataTypes) => {
    const Tasklist = sequelize.define('Tasklist', {
        id: {
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },
        userId: {
            allowNull: false,
            type: DataTypes.UUID,
            references: { model: 'Users', key: 'id' }
        },
        name: DataTypes.STRING,
        color: DataTypes.STRING,
        isShared: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    });

    Tasklist.associate = function (models) {
        Tasklist.hasMany(models.Project, { as: 'projects', foreignKey: 'tasklistId', onDelete: 'cascade' });
        Tasklist.hasMany(models.Task, { as: 'tasks', foreignKey: 'tasklistId', onDelete: 'cascade', hooks: true });
        Tasklist.belongsTo(models.User, {as: 'user', foreignKey: 'userId', foreignKeyConstraint: true, onDelete: 'cascade'});
        
    };
    return Tasklist;
};