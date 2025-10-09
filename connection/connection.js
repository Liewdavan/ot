const mysql = require('mysql2');
const config = require('../config/config.js');

// create a pool
const pool = mysql.createPool(config.db);

// test connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Failed to connect to MySQL:', err.message);
    process.exit(1);
  }
  console.log('✅ MySQL Connection established successfully.');
  connection.release(); // release back to pool
});

module.exports = pool;
