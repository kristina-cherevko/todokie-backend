const express = require("express");
const bodyParser = require("body-parser");
const validator = require('express-validator');

const boolParser = require('express-query-boolean');
const cors = require('cors');
const app = express();
const errorHandler = require('./controllers/middlewares/error-handler.middleware.js');

app.use(bodyParser.json());
app.use(boolParser());
// app.use(validator());

const corsOptions = {
    credentials: true,
    origin: "*",
    optionsSuccessStatus: 200
};
 
process.env['SECRET'] = 'TEST123$#'; //TODO: figure out why not working on Windows
app.set('secret', process.env.SECRET);

app.use('/api/v1/', cors(corsOptions), require('./controllers/v1/routes'));
app.use('/api/v1/', errorHandler);


let server = app.listen(process.env.PORT || 8080, function () {
    let port = server.address().port;
    console.log("App now running on port", port);
});