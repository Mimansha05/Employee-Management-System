const mysql = require("mysql2");

/**
 * MySQL Database Connection
 * Connects to employee_system database
 * Update credentials as needed for your environment
 */
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "mimo",
  database: process.env.DB_NAME || "employee_system"
});

/**
 * Connect to database and log status
 */
db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
    // Retry connection after 5 seconds
    setTimeout(() => {
      console.log("🔄 Retrying database connection...");
      db.connect();
    }, 5000);
  } else {
    console.log("✅ Connected to MySQL database: employee_system");
  }
});

/**
 * Handle connection errors after initial connection
 */
db.on("error", (err) => {
  console.error("❌ Database error:", err);
  if (err.code === "PROTOCOL_CONNECTION_LOST") {
    db.connect();
  }
  if (err.code === "ER_CON_COUNT_ERROR") {
    setTimeout(() => db.connect(), 5000);
  }
  if (err.code === "PROTOCOL_ERROR") {
    db.connect();
  }
});

module.exports = db;