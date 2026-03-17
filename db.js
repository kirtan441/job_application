const mysql = require('mysql2/promise');
const env = require('dotenv');

env.config();

const connection = mysql.createPool ({
    host: "localhost",
    user: "root",
    password: "15072004",
    database: "job_application"
});

module.exports = connection;
