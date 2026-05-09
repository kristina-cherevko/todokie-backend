'use strict';
const crypto = require('crypto');

let genRandomString = function(length){
    return crypto.randomBytes(Math.ceil(length/2))
            .toString('hex') /** convert to hexadecimal format */
            .slice(0,length);   /** return required number of characters */
};

let sha512 = function(password, salt){
    var hash = crypto.createHmac('sha512', salt); /** Hashing algorithm sha512 */
    hash.update(password);
    var value = hash.digest('hex');
    return {
        salt:salt,
        hash:value
    };
};

module.exports = {
    hash: function(value){
        var salt = genRandomString(16);
        return sha512(value, salt);
    },

    validate: function(value, salt, hash) {
        var result = sha512(value, salt);
        return result.hash === hash;
    }
}