const _ = require('lodash');

class UserModel {
    constructor(userData) {
        this.permissions = [];
        _.assign(this, userData);
    }

    hasPermission(permission) {
        if (!this.permissions) {
            return false;
        }

        return this.permissions.indexOf(permission) !== -1;
    }

    hasAnyPermission(permissions) {
        if (!this.permissions) {
            return false;
        }

        return _.intersection(this.permissions, permissions).length > 0;
    }

    hasAllPermission(permissions) {
        if (!this.permissions || !permissions) {
            return false;
        }

        return _.intersection(this.permissions, permissions).length === permissions.length;
    }
}

module.exports = UserModel;