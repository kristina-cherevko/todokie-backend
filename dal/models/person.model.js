'use strict';
const {
    Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
    const Person = sequelize.define('Person', {
        id: {
            primaryKey: true,
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
        },
        firstName: DataTypes.STRING,
        lastName: DataTypes.STRING,
        middleName: DataTypes.STRING,
        
        phone: DataTypes.STRING,
        email: DataTypes.STRING,
        birthday: DataTypes.DATEONLY,
        sex: {
            type: DataTypes.ENUM,
            values: ['Female', 'Male']
        }
    });

    Person.associate = function (models) {
        Person.hasOne(models.User, { as: 'user', foreignKey: 'personId', foreignKeyConstraint: true });
    };
    return Person;
};