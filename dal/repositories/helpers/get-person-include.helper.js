/**
 * Created by kz on 10/12/17.
 */
const models = require('../../models');

module.exports = (includeAddress = false) => {
    let payload = {
        model: models.Person,
        as: "person",
        attributes: {exclude: ['updatedAt', 'createdAt', 'photoFileId', 'deletedAt']}
    };

    if (includeAddress) {
        payload.include = [{
            model: models.Address,
            as: 'postalAddress'
        }];
    }

    return payload;
};