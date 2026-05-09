const mkdirp = require('mkdirp');

const config = require('../config/appConfig.js').get();
const winston = require('winston');
const moment = require('moment');

let loggerFolder = config.logs.folder + '/api/';
mkdirp(loggerFolder)

var logger =  winston.createLogger({
    transports: [
        new winston.transports.File({
            level: config.logs.level,
            filename: loggerFolder + 'api-logs.log',
            handleExceptions: true,
            json: false,
            maxsize: 20971520,
            maxFiles: 10,
            colorize: false,
            timestamp: function () {
                return (moment().format('MM/DD/YY HH:mm:ss'))
            }
        }),
        new winston.transports.Console({
            level: 'debug',
            handleExceptions: true,
            json: false,
            colorize: true
        })
    ],
    exitOnError: false,
});

logger.setLevels(winston.config.syslog.levels);

module.exports = logger;
module.exports.stream = {
    write: function (message, encoding) {
        logger.info(message.substring(0, message.lastIndexOf('\n')));
    }
};

module.exports.statStream = {
    write: function (message, encoding) {
        logger.notice(message.substring(0, message.lastIndexOf('\n')));
    }
};
