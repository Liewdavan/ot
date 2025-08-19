const mysql = require('mysql2');
const config = require('../config/config.js');

const pool = mysql.createPool(config.db);

const promisePool = pool.promise();
promisePool.getConnection()
  .then((connection) => {
    console.log('✅ MySQL Connection established successfully.');
    connection.release(); 
  })
  .catch((err) => {
    console.error('❌ Failed to connect to MySQL:', err.message);
    process.exit(1);
  });

module.exports = promisePool;
