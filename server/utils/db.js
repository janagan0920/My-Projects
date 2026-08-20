const mongoose = require('mongoose');

let isMongoConnected = false;

const checkConnection = () => {
    return mongoose.connection.readyState === 1;
};

module.exports = {
    checkConnection
};
