/**
 * Created by kz on 7/14/17.
 */
const logger = require('../../lib/logger');
const uuid = require('uuid');

function handleError(err, req, res, next) {
    let errorId = uuid.v4();

    logger.error(`[${errorId}]`,err);
    if (req.app.get('env') === 'development') {
        res.status(err.status || 500);
        res.json({
            message: err.message,
            error: err,
            errorId: errorId
        });
    }
    else {
        res.status(err.status || 500);
        res.json({
            message: err.message,
            errorId: errorId
        });
    }

    next(err);
}

module.exports = handleError;