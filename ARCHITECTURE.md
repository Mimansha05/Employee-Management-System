# 🏗️ Architecture Diagram - Employee Management System

## Application Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Frontend)                         │
│                   (Browser/Mobile/Postman)                       │
└────────────────────────────┬──────────────────────────────────────┘
                             │
                    HTTP Request/Response
                             │
┌────────────────────────────▼──────────────────────────────────────┐
│                      EXPRESS SERVER (Port 5000)                    │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ MIDDLEWARE STACK                                          │   │
│  │ • express.json()                                          │   │
│  │ • cors()                                                  │   │
│  │ • verifyToken (on protected routes)                       │   │
│  │ • authorize (role checking)                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                             │                                     │
│  ┌──────────────┬───────────┼───────────┬───────────┐           │
│  │              │           │           │           │           │
│  ▼              ▼           ▼           ▼           ▼           │
│ ┌────┐    ┌──────────┐ ┌─────────┐ ┌────────┐ ┌────────┐      │
│ │GET │    │ POST     │ │ Status  │ │ Auth   │ │ Employee
│ │ /  │    │ /login   │ │ Routes  │ │ Routes │ │ Routes │      │
│ └────┘    └──────────┘ └─────────┘ └────────┘ └────────┘      │
│             │                                       │            │
│  ┌──────────▼─────────────────────────────────────▼──────┐     │
│  │              CONTROLLERS                              │     │
│  │  • authController.js (login)                          │     │
│  │  • employeeController.js (employees, profile)         │     │
│  └──────────────────┬─────────────────────────────────────┘     │
│                     │                                            │
│  ┌──────────────────▼──────────────────────────────────────┐    │
│  │        DATABASE QUERIES & BUSINESS LOGIC                │    │
│  │  • Query construction                                    │    │
│  │  • Parameter binding (SQL injection prevention)         │    │
│  │  • Error handling                                        │    │
│  └──────────────────┬──────────────────────────────────────┘    │
└─────────────────────┼──────────────────────────────────────────┘
                      │
                      │ MySQL Protocol (Port 3306)
                      │
┌─────────────────────▼──────────────────────────────────────────┐
│                    MYSQL DATABASE                              │
│              (employee_system schema)                          │
│                                                                │
│  ┌─────────┐  ┌──────┐  ┌────────────┐  ┌──────────┐         │
│  │ User    │  │ Role │  │ Employee   │  │Department
│  │ Table   │  │Table │  │ Table      │  │ Table    │         │
│  └─────────┘  └──────┘  └────────────┘  └──────────┘         │
│                                                                │
│  ┌──────────┐                                                  │
│  │ Job      │                                                  │
│  │ Table    │                                                  │
│  └──────────┘                                                  │
└────────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
┌──────────────┐
│  User Login  │
│ username +   │
│ password     │
└──────┬───────┘
       │ POST /api/auth/login
       ▼
┌────────────────────────────┐
│ authController.login()     │
├────────────────────────────┤
│ 1. Validate inputs         │
│ 2. Query User table        │
│ 3. Check if user exists    │
└──────┬─────────────────────┘
       │
       ▼
   ┌─ User Found?
   │
   ├─ NO → Return 401
   │      "Invalid username/password"
   │
   └─ YES ▼
      ┌────────────────────────────┐
      │ bcrypt.compare()           │
      │ password vs hashed_pwd     │
      └──────┬─────────────────────┘
             │
             ▼
         ┌─ Match?
         │
         ├─ NO → Return 401
         │       "Invalid username/password"
         │
         └─ YES ▼
            ┌────────────────────────────┐
            │ jwt.sign({                 │
            │  user_id,                  │
            │  username,                 │
            │  role_id,                  │
            │  role                      │
            │ })                         │
            └──────┬─────────────────────┘
                   │
                   ▼
            ┌────────────────────────────┐
            │ Return 200:                │
            │ {                          │
            │   token: "JWT_TOKEN",      │
            │   user: { user_id, role }  │
            │ }                          │
            └────────────────────────────┘
```

---

## Protected Route Access Flow

```
┌──────────────────────────────────────────┐
│ Client Request to Protected Route        │
│ (e.g., GET /api/employees)              │
│                                          │
│ Headers:                                 │
│ Authorization: Bearer <JWT_TOKEN>        │
└──────┬───────────────────────────────────┘
       │
       ▼
┌────────────────────────────────────────────────┐
│ verifyToken MIDDLEWARE                         │
├────────────────────────────────────────────────┤
│ 1. Extract token from Authorization header     │
│ 2. jwt.verify(token, JWT_SECRET)              │
│ 3. Decode token → Extract user info           │
│ 4. Attach user to req.user                    │
└──────┬───────────────────────────────────────────┘
       │
       ▼
   ┌─ Token Valid?
   │
   ├─ NO → Return 401
   │       "Invalid/Expired token"
   │
   └─ YES ▼
      ┌───────────────────────────────────────────┐
      │ authorize(['Admin', 'HR']) MIDDLEWARE     │
      ├───────────────────────────────────────────┤
      │ Check if req.user.role in allowed roles   │
      └──────┬────────────────────────────────────┘
             │
             ▼
         ┌─ Role Authorized?
         │
         ├─ NO → Return 403
         │       "Access denied"
         │
         └─ YES ▼
            ┌────────────────────────────────────┐
            │ Controller executes                │
            │ Business logic runs                │
            │ Database queries execute           │
            │ Response sent to client            │
            └────────────────────────────────────┘
```

---

## Database Schema Relationships

```
┌──────────────────────┐
│       ROLE           │  (role_id, role_name)
│ (Admin, HR, Emp)     │
└──────────┬───────────┘
           │ 1
           │
           │ N
           ▼
┌──────────────────────────────────────────┐
│          USER                            │
│ (user_id, username, password, role_id)   │
└──────────┬───────────────────────────────┘
           │ 1
           │
           │ 0 or 1
           ▼
┌────────────────────────────────────────────────┐
│     EMPLOYEE                                   │
│ (employee_id, name, email, department_id,     │
│  job_id, user_id)                             │
└───────┬─────────────────────────┬──────────────┘
        │                         │
        │ N                       │ N
        │                         │
        ▼ 1                       ▼ 1
┌────────────────────┐     ┌──────────────────┐
│   DEPARTMENT       │     │   JOB            │
│ (department_id,    │     │ (job_id,         │
│  dept_name)        │     │  job_title)      │
└────────────────────┘     └──────────────────┘
```

---

## File Structure & Responsibilities

```
server.js (Main Application)
├── Express app setup
├── Middleware registration
├── Route mounting
├── Error handling
└── Server startup

db.js (Database Connection)
└── MySQL connection pool

routes/
├── auth.js
│   └── POST /api/auth/login
└── employee.js
    ├── GET /api/employees (Admin, HR)
    ├── POST /api/employees (Admin)
    └── GET /api/profile (All authenticated)

controllers/
├── authController.js
│   └── login() - Validate credentials, generate JWT
└── employeeController.js
    ├── getAllEmployees() - Fetch with JOINs
    ├── addEmployee() - Insert new record
    └── getProfile() - User's personal profile

middleware/
└── authMiddleware.js
    ├── verifyToken - JWT validation
    └── authorize(roles) - Role checking
```

---

## API Response Examples

### 1️⃣ Login Success
```
POST /api/auth/login
Status: 200 OK

{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "user_id": 1,
    "username": "admin",
    "role": "Admin"
  }
}
```

### 2️⃣ Get Employees Success
```
GET /api/employees
Status: 200 OK

{
  "message": "Employees fetched successfully",
  "count": 4,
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
```

### 3️⃣ Unauthorized (No Token)
```
GET /api/employees
Status: 401 Unauthorized

{
  "error": "Access denied. No token provided."
}
```

### 4️⃣ Forbidden (Insufficient Role)
```
GET /api/employees
Headers: Authorization: Bearer <employee_token>
Status: 403 Forbidden

{
  "error": "Access denied. Required roles: Admin, HR"
}
```

---

## Data Flow Example: Get All Employees

```
CLIENT                          SERVER                          DATABASE
   │                               │                              │
   ├──────── GET /employees ──────>│                              │
   │  (with Authorization header)  │                              │
   │                               │                              │
   │                          [verifyToken]                        │
   │                          ✓ Token valid                       │
   │                          ✓ Extract user info                 │
   │                               │                              │
   │                         [authorize(['Admin','HR'])]          │
   │                          ✓ User has access                  │
   │                               │                              │
   │                     [employeeController.                     │
   │                      getAllEmployees()]                      │
   │                               │                              │
   │                               ├─────SELECT e.*, d.*, j.*──>  │
   │                               │  FROM Employee               │
   │                               │  JOIN Department             │
   │                               │  JOIN Job                    │
   │                               │                              │
   │                               │<─── Results (4 rows) ────────│
   │                               │                              │
   │<────── JSON Response ────────┤                              │
   │  [                            │                              │
   │    {employee details},        │                              │
   │    {employee details},        │                              │
   │    ...                        │                              │
   │  ]                            │                              │
   │                               │                              │
```

---

## Security Layers

```
LAYER 1: Authentication (Is user who they claim to be?)
├── Username validation
├── Password hashing (bcrypt)
└── JWT token generation & validation

LAYER 2: Authorization (Can user do what they request?)
├── Token verification
├── Role checking
└── Per-endpoint permissions

LAYER 3: Data Protection
├── Parameterized queries (prevent SQL injection)
├── CORS configuration
├── Error message sanitization (no sensitive info in errors)
└── HTTPS (in production)

LAYER 4: Database Protection
├── Foreign key constraints
├── Data validation
├── Connection pooling
└── Auto-reconnect on failure
```

---

## Environment Configuration

```
Development (current):
├── DB: localhost:3306
├── JWT_SECRET: development-key
├── CORS: http://localhost:3000
└── PORT: 5000

Production:
├── DB: prod-db.example.com:3306
├── JWT_SECRET: strong-random-string
├── CORS: https://yourdomain.com
├── PORT: 443 (HTTPS)
└── NODE_ENV: production
```

---

This architecture provides:
✅ Clean separation of concerns
✅ Scalable structure
✅ Security at multiple layers
✅ Easy to test and maintain
✅ Production-ready patterns
