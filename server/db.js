const {Pool} = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});


const sepomexpool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: 'sepomex_db',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
})
module.exports = {pool, sepomexpool};