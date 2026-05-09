require('dotenv').config();
module.exports = {
    username: process.env.KC_DB_USER || 'todo',
    password: process.env.KC_DB_PASSWORD || 'gv7BvROpdL7G99VZP$1ll_YHMVtiVIzKG7zIcsG]cov^y2IZ',
    database: "todo",
    dialect: "postgres",
    protocol: "postgres",
    host: process.env.KC_DB_HOST || 'localhost',
    port: process.env.KC_DB_PORT || 5432,
    logging: false,
    operatorsAliases: 0
};
