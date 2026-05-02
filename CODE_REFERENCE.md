# 📖 Complete Code Reference Guide

## 🔑 Key Implementation Details

### 1. JWT Authentication (authMiddleware.js)

**Token Structure:**
```javascript
{
  user_id: 1,
  username: "admin",
  role_id: 1,
  role: "Admin",
  iat: 1704067200,    // issued at
  exp: 1704153600     // expires (24 hours)
}
```

**How to use JWT:**
```javascript
// Client sends request:
GET /api/employees
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

// Server extracts and verifies:
const token = authorization.slice(7);  // Remove "Bearer " prefix
const decoded = jwt.verify(token, JWT_SECRET);
// decoded now contains user_id, username, role, etc.
```

---

### 2. Password Hashing (authController.js)

**Hashing a password:**
```javascript
const bcrypt = require('bcrypt');

// When user registers (not in this project, but useful):
const hashedPassword = await bcrypt.hash(plainPassword, 10);
// 10 = salt rounds (higher = more secure but slower)

// When user logs in:
const isValidPassword = await bcrypt.compare(plainPassword, hashedPassword);
// Returns true/false
```

**Example hash:**
```
Plain:   "admin123"
Hashed:  $2b$10$gSvqqUNYYE1H7e2e5hqc1OG.tN0HwzALpLcShLLgfkPPNQ9J2u4jK
```

Each time you hash the same password, you get a different hash (but still matches):
```
bcrypt.compare("admin123", hash1) → true
bcrypt.compare("admin123", hash2) → true (different hash, same password)
```

---

### 3. Role-Based Access Control (authMiddleware.js)

**How authorization works:**
```javascript
// Define role requirements per route:
router.get(
  '/employees',
  verifyToken,              // Step 1: Verify token
  authorize(['Admin', 'HR']),  // Step 2: Check role
  employeeController.getAllEmployees  // Step 3: Execute
);

// In the authorize middleware:
const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Access denied' 
      });
    }
    next();  // User has proper role, continue
  };
};
```

**Role Matrix:**
```
Route              GET /emp  POST /emp  GET /prof
Admin              ✅        ✅         ✅
HR                 ✅        ❌         ✅
Employee           ❌        ❌         ✅
(No Token)         ❌        ❌         ❌
```

---

### 4. Database Queries (employeeController.js)

**Safe Query with Parameters:**
```javascript
// ✅ SAFE - Uses parameterized queries
const query = `
  SELECT e.*, d.department_name, j.job_title
  FROM Employee e
  JOIN Department d ON e.department_id = d.department_id
  JOIN Job j ON e.job_id = j.job_id
`;

db.query(query, (err, results) => {
  if (err) throw err;
  // Use results
});

// With parameters (prevents SQL injection):
db.query(
  'INSERT INTO Employee (name, email, department_id) VALUES (?, ?, ?)',
  [name, email, department_id],
  (err, result) => {
    // User input is safely parameterized
  }
);

// ❌ UNSAFE - String concatenation
const badQuery = `
  INSERT INTO Employee VALUES ('${name}', '${email}')
  // If name = "John'); DROP TABLE User; --"
  // This would delete the User table!
`;
```

---

### 5. Error Handling Patterns

**Status Codes Reference:**
```javascript
200 OK               - Request successful
201 Created          - Resource created (POST)
400 Bad Request      - Invalid input/missing fields
401 Unauthorized     - No token or token invalid
403 Forbidden        - Token valid but insufficient permission
404 Not Found        - Route doesn't exist
500 Server Error     - Database or server error
```

**Example error handling:**
```javascript
// Input validation
if (!username || !password) {
  return res.status(400).json({ 
    error: 'Username and password required' 
  });
}

// Authentication failure
if (results.length === 0) {
  return res.status(401).json({ 
    error: 'Invalid username or password' 
  });
}

// Authorization failure
if (!allowedRoles.includes(req.user.role)) {
  return res.status(403).json({ 
    error: 'Access denied' 
  });
}

// Database error
if (err) {
  console.error('Database error:', err);
  return res.status(500).json({ 
    error: 'Database error' 
  });
}
```

---

## 🛠️ Common Tasks & Solutions

### Task 1: Add a New User to Database

```javascript
// Step 1: Hash the password
const bcrypt = require('bcrypt');
const plainPassword = 'password123';
const hashedPassword = await bcrypt.hash(plainPassword, 10);

// Step 2: Insert into database
const query = `
  INSERT INTO User (username, password, role_id)
  VALUES (?, ?, ?)
`;

db.query(query, ['john_doe', hashedPassword, 3], (err, result) => {
  if (!err) {
    console.log('User added with ID:', result.insertId);
  }
});
```

### Task 2: Create an API Endpoint

```javascript
// 1. Create controller function (controllers/example.js)
const getExample = (req, res) => {
  // req.user has: { user_id, username, role, ... }
  // Access user info here
  res.json({ user_id: req.user.user_id });
};

// 2. Add route (routes/example.js)
router.get(
  '/example',
  verifyToken,
  authorize(['Admin']),
  getExample
);

// 3. Mount in server.js
app.use('/api', require('./routes/example'));

// Usage:
// GET http://localhost:5000/api/example
// Authorization: Bearer <token>
```

### Task 3: Validate User Input

```javascript
const addEmployee = (req, res) => {
  const { name, email, department_id, job_id, user_id } = req.body;

  // Validation 1: Check if all fields exist
  if (!name || !email || !department_id || !job_id || !user_id) {
    return res.status(400).json({ 
      error: 'All fields are required' 
    });
  }

  // Validation 2: Check email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      error: 'Invalid email format' 
    });
  }

  // Validation 3: Check field types
  if (isNaN(department_id) || isNaN(job_id)) {
    return res.status(400).json({ 
      error: 'IDs must be numbers' 
    });
  }

  // All validations passed, proceed with database insert
};
```

### Task 4: Test Protected Route with Token

**Using Postman:**
1. Get token from login
2. Add header: `Authorization: Bearer <token>`
3. Send request

**Using fetch() in JavaScript:**
```javascript
const token = 'eyJhbGciOiJIUzI1NiIs...';

fetch('http://localhost:5000/api/employees', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log(data));
```

**Using axios in JavaScript:**
```javascript
const token = 'eyJhbGciOiJIUzI1NiIs...';

axios.get('http://localhost:5000/api/employees', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
.then(res => console.log(res.data))
.catch(err => console.error(err));
```

---

## 🔍 Debugging Tips

### Debug Issue: Token Not Recognized

```javascript
// Check 1: Is token in correct format?
const authHeader = 'Bearer eyJhbGciOiJIUzI1NiIs...';  // ✅ Correct
const authHeader = 'eyJhbGciOiJIUzI1NiIs...';        // ❌ Wrong

// Check 2: Extract correctly?
const token = authHeader.slice(7);  // Remove "Bearer "
console.log('Token:', token);  // Should log the long string

// Check 3: Is JWT_SECRET the same?
// If you change JWT_SECRET, old tokens won't work!

// Check 4: Has token expired?
jwt.decode(token);  // If exp < current time, it's expired
```

### Debug Issue: Access Denied for Valid Token

```javascript
// Check 1: Is user role in allowed roles?
console.log('User role:', req.user.role);       // What role?
console.log('Allowed roles:', allowedRoles);    // What's allowed?

// Check 2: Are role names exact match?
// ✅ 'Admin' matches authorize(['Admin'])
// ❌ 'admin' doesn't match authorize(['Admin'])

// Check 3: Is authorize middleware in correct position?
// ✅ verifyToken → authorize → controller
// ❌ authorize → verifyToken → controller (wrong order!)
```

### Debug Issue: Database Connection Failed

```javascript
// Check if MySQL is running:
// On Windows: Services → Look for MySQL service
// On Mac: brew services list | grep mysql
// On Linux: sudo systemctl status mysql

// Check credentials:
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);

// Test connection manually:
mysql -h localhost -u root -p employee_system
```

---

## 📝 Code Snippets for Common Features

### Login Endpoint Response

```javascript
// Success response
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "user_id": 1,
    "username": "admin",
    "role": "Admin"
  }
}

// Error response
{
  "error": "Invalid username or password"
}
```

### Get Employees Response

```javascript
// Success response
{
  "message": "Employees fetched successfully",
  "count": 3,
  "data": [
    {
      "employee_id": 1,
      "name": "John Doe",
      "email": "john.doe@company.com",
      "department_name": "IT",
      "job_title": "Software Engineer",
      "user_id": 3
    }
  ]
}

// Error response (insufficient role)
{
  "error": "Access denied. Required roles: Admin, HR"
}
```

### Add Employee Response

```javascript
// Success response (201 Created)
{
  "message": "Employee added successfully",
  "employeeId": 5
}

// Error response (bad input)
{
  "error": "All fields (name, email, department_id, job_id, user_id) are required"
}
```

---

## 🚀 Best Practices Used

✅ **Async/Await:** (authController uses async functions)
```javascript
// Good: async function with error handling
async function verifyPassword(plain, hashed) {
  try {
    const match = await bcrypt.compare(plain, hashed);
    return match;
  } catch (error) {
    console.error('Error:', error);
  }
}
```

✅ **Middleware Chaining:** (routes/employee.js)
```javascript
// Multiple middleware in order
router.get(
  '/employees',
  verifyToken,           // 1st: Verify JWT
  authorize(['Admin']),  // 2nd: Check role
  getAllEmployees        // 3rd: Execute logic
);
```

✅ **Error Handling:** (controllers)
```javascript
// Check for errors before proceeding
db.query(query, (err, results) => {
  if (err) {
    console.error('Database error:', err);
    return res.status(500).json({ error: 'Database error' });
  }
  // Process results only if no error
  res.json(results);
});
```

✅ **Input Validation:** (controllers)
```javascript
// Validate before using
if (!username || !password) {
  return res.status(400).json({ 
    error: 'Required fields missing' 
  });
}
```

✅ **Parameterized Queries:** (controllers)
```javascript
// Safe from SQL injection
db.query(
  'INSERT INTO User (username, password) VALUES (?, ?)',
  [username, password],  // Parameters separated from query
  callback
);
```

---

## 📚 Module Dependencies

```javascript
// express - Web framework
const express = require('express');
const app = express();

// mysql2 - Database driver
const mysql = require('mysql2');
const db = mysql.createConnection({ ... });

// jsonwebtoken - JWT creation & verification
const jwt = require('jsonwebtoken');
const token = jwt.sign(payload, secret);
const decoded = jwt.verify(token, secret);

// bcrypt - Password hashing
const bcrypt = require('bcrypt');
const hash = await bcrypt.hash(password, 10);
const match = await bcrypt.compare(plain, hash);

// cors - Cross-Origin Resource Sharing
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:3000' }));
```

---

## 🎯 Complete Login Example

**Client Side (JavaScript/Postman):**
```javascript
// 1. Send login request
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

// 2. Receive response
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJ1c2VybmFtZSI6ImFkbWluIiwicm9sZV9pZCI6MSwicm9sZSI6IkFkbWluIiwiaWF0IjoxNzA0MDY3MjAwLCJleHAiOjE3MDQxNTM2MDB9.eZOiITz9...",
  "user": {
    "user_id": 1,
    "username": "admin",
    "role": "Admin"
  }
}

// 3. Store token in localStorage
localStorage.setItem('token', response.token);

// 4. Use token in subsequent requests
GET http://localhost:5000/api/employees
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Server Side (Node.js):**
```javascript
// 1. Receive login request in authController.login()
const { username, password } = req.body;

// 2. Query database for user
db.query('SELECT * FROM User WHERE username = ?', [username], ...);

// 3. Compare password with bcrypt
const isValid = await bcrypt.compare(password, user.password);

// 4. Generate JWT token
const token = jwt.sign({ user_id, username, role }, JWT_SECRET, { expiresIn: '24h' });

// 5. Send token to client
res.json({ token, user });

// 6. When client sends request with token
// verifyToken middleware extracts and validates token
const decoded = jwt.verify(token, JWT_SECRET);
req.user = decoded;  // Now req.user has all user info

// 7. authorize() middleware checks role
if (!allowedRoles.includes(req.user.role)) {
  return res.status(403).json({ error: 'Access denied' });
}

// 8. Controller executes with verified user info
```

---

## 🔒 Security Checklist

- ✅ Passwords hashed with bcrypt (10 rounds)
- ✅ JWT tokens have 24-hour expiration
- ✅ Tokens verified on every protected route
- ✅ Parameterized queries prevent SQL injection
- ✅ CORS configured for allowed domains
- ✅ Error messages don't leak sensitive info
- ⚠️  JWT_SECRET should be changed in production
- ⚠️  Use HTTPS in production (HTTP only for development)
- ⚠️  Credentials should be in .env file, not in code

---

## Full ER Schema APIs

The backend now supports the expanded DBMS ER schema:

- `Employee.supervisor_id`
- `Project`
- `Works_On`
- `Dependent`
- `Dept_Locations`

Route summary:

```txt
GET  /api/employees
POST /api/employees
POST /api/projects/:projectId/employees
GET  /api/employees-with-projects
GET  /api/employees-with-dependents
GET  /api/departments-with-locations
```

Detailed route definitions, SQL queries, and example JSON are documented in
`ER_API_REFERENCE.md`.

The upgraded dashboard pages, API integration examples, reusable table helper,
and page structure are documented in `FRONTEND_ER_DASHBOARD.md`.

---

This reference guide covers all key concepts, patterns, and solutions used in the Employee Management System backend!
