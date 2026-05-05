const mysql = require("mysql2");

/**
 * MySQL connection pool.
 * The exported pool still supports db.query(...), so existing controllers work
 * while allowing concurrent API requests during demos.
 */
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "mimo",
  database: process.env.DB_NAME || "employee_system",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0
});

const promisePool = db.promise();

db.queryAsync = (query, params = []) => promisePool.query(query, params).then(([rows]) => rows);

db.getConnection((err, connection) => {
  if (err) {
    console.error("Database connection failed:", err.message);
    return;
  }

  console.log(`Connected to MySQL database: ${process.env.DB_NAME || "employee_system"}`);
  connection.release();
});

module.exports = db;
