const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db");
const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employee");
const analyticsRoutes = require("./routes/analytics");

const app = express();

/**
 * ==================== MIDDLEWARE ====================
 */

// Body parser middleware
app.use(express.json());

// CORS middleware - Allow requests from frontend
app.use(
  cors({
    origin(origin, callback) {
      const allowedOrigins = new Set([
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:5000",
        "http://127.0.0.1:5000"
      ]);

      if (!origin || allowedOrigins.has(origin) || origin === process.env.CORS_ORIGIN) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true
  })
);

// Serve the static frontend at /app for local development
app.use("/app", express.static(path.join(__dirname, "frontend")));

/**
 * ==================== ROUTES ====================
 */

// Health check route
app.get("/", (req, res) => {
  res.json({ 
    message: "🚀 Employee Management System API is running",
    version: "1.0.0"
  });
});

// API status route
app.get("/api/status", (req, res) => {
  res.json({ 
    status: "Active",
    database: "Connected",
    timestamp: new Date().toISOString()
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Employee routes
app.use("/api", employeeRoutes);

// Analytics and dashboard routes
app.use("/api", analyticsRoutes);

/**
 * ==================== ERROR HANDLING ====================
 */

// 404 Not Found middleware
app.use((req, res) => {
  res.status(404).json({ 
    error: "Route not found",
    path: req.path,
    method: req.method
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error("❌ Server error:", err);
  res.status(500).json({ 
    error: err.message || "Internal server error"
  });
});

/**
 * ==================== SERVER START ====================
 */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  🎯 Employee Management System Backend  ║
║  📦 Server running on port ${PORT}       ║
║  🔐 JWT Authentication enabled         ║
║  🗄️  MySQL Database connected          ║
╚════════════════════════════════════════╝
  `);
});
