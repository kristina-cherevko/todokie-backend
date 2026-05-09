/**
 * Created by kz on 11/24/17.
 */
let db = require('../models');
function getPerson(personId) {
    const query = {
        where: {id: personId}
    };

    return db.Person.findOne(query);
}
function createPerson(payload) {
    return db.Person.create(payload);
}

module.exports = {
    getPerson: getPerson,
    createPerson: createPerson
};