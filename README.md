# Employee Management System - Backend API

A complete Node.js backend for Employee Management System with JWT authentication and role-based access control (RBAC).

## 🚀 Features

- ✅ **JWT Authentication** - Secure token-based authentication
- ✅ **Role-Based Access Control (RBAC)** - Admin, HR, Employee roles
- ✅ **Password Hashing** - bcrypt for secure password storage
- ✅ **Modular Architecture** - Clean separation of concerns
- ✅ **Error Handling** - Comprehensive error handling with proper status codes
- ✅ **CORS Support** - Cross-origin resource sharing enabled
- ✅ **Environment Configuration** - Supports .env file for configuration

## 📋 Prerequisites

- Node.js (v14+)
- MySQL (v5.7+)
- npm or yarn

## 🔧 Installation

1. **Clone or extract the project**

```bash
cd employee-backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure database**

- Create MySQL database: `employee_system`
- Run the SQL migration (see SAMPLE_DATA.sql for schema and sample data)

4. **Setup environment variables**

```bash
# Copy .env.example to .env
cp .env.example .env

# Update .env with your database credentials
```

5. **Start the server**

```bash
npm start
# or for development with auto-reload
npm run dev
```

Server runs on `http://localhost:5000`

## 📁 Project Structure

```
employee-backend/
├── middleware/           # Authentication & authorization middleware
│   └── authMiddleware.js
├── controllers/          # Business logic
│   ├── authController.js
│   └── employeeController.js
├── routes/              # Route handlers
│   ├── auth.js
│   └── employee.js
├── db.js               # Database connection
├── server.js           # Main application file
├── package.json
└── .env.example
```

## 🔐 API Endpoints

### 1. **Authentication**

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "user_id": 1,
    "username": "admin",
    "role": "Admin"
  }
}
```

### 2. **Employees** (Protected Routes)

#### Get All Employees
```
GET /api/employees
Authorization: Bearer <token>

Roles: Admin, HR

Response:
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

#### Add New Employee
```
POST /api/employees
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Alice Brown",
  "email": "alice.brown@company.com",
  "department_id": 1,
  "job_id": 1,
  "user_id": 4
}

Roles: Admin only

Response:
{
  "message": "Employee added successfully",
  "employeeId": 5
}
```

#### Get User Profile
```
GET /api/profile
Authorization: Bearer <token>

Roles: All authenticated users

Response:
{
  "message": "Profile fetched successfully",
  "data": {
    "user_id": 1,
    "username": "admin",
    "role": "Admin",
    "employee": null
  }
}
```

## 🧪 Testing with Postman

### Step 1: Login (Get Token)
1. Create a **POST** request to `http://localhost:5000/api/auth/login`
2. Set Body (raw JSON):
```json
{
  "username": "admin",
  "password": "admin123"
}
```
3. Send the request and copy the `token` value

### Step 2: Use Token for Protected Routes
1. Create a **GET** request to `http://localhost:5000/api/employees`
2. Go to **Headers** tab
3. Add header: `Authorization` with value `Bearer <paste_token_here>`
4. Send the request

### Example Postman Collection

```json
{
  "info": {
    "name": "Employee Management System",
    "version": "1.0"
  },
  "item": [
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "raw": "{\"username\":\"admin\",\"password\":\"admin123\"}"
        },
        "url": {
          "raw": "http://localhost:5000/api/auth/login",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "auth", "login"]
        }
      }
    },
    {
      "name": "Get Employees",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{token}}"
          }
        ],
        "url": {
          "raw": "http://localhost:5000/api/employees",
          "protocol": "http",
          "host": ["localhost"],
          "port": "5000",
          "path": ["api", "employees"]
        }
      }
    }
  ]
}
```

## 🛡️ Authentication & Authorization

### How JWT Works

1. User logs in with username and password
2. Server validates credentials and generates a JWT token
3. Token contains: `user_id`, `username`, `role_id`, `role`, and expiration time
4. Client sends token in `Authorization: Bearer <token>` header
5. Server verifies token and grants access to protected routes

### Roles & Permissions

| Role | GET /employees | POST /employees | GET /profile |
|------|:--:|:--:|:--:|
| Admin | ✅ | ✅ | ✅ |
| HR | ✅ | ❌ | ✅ |
| Employee | ❌ | ❌ | ✅ |

## 🐛 Troubleshooting

### Issue: Database connection failed
- Check MySQL is running
- Verify credentials in `.env` file
- Ensure database `employee_system` exists

### Issue: Invalid token error
- Make sure token is passed in `Authorization: Bearer <token>` format
- Check if token has expired (expires in 24 hours)

### Issue: Access denied error
- Verify your user's role matches the required roles for the endpoint
- Admin has full access to all endpoints

## 📚 Error Responses

```json
// 400 Bad Request
{
  "error": "Username and password are required"
}

// 401 Unauthorized
{
  "error": "Invalid username or password"
}

// 403 Forbidden
{
  "error": "Access denied. Required roles: Admin"
}

// 500 Internal Server Error
{
  "error": "Database error"
}
```

## 🔒 Security Best Practices

- ✅ Passwords are hashed using bcrypt
- ✅ JWT tokens have expiration (24 hours)
- ✅ Sensitive data validation on backend
- ✅ CORS configured for frontend communication
- ⚠️ Change `JWT_SECRET` in production
- ⚠️ Use HTTPS in production
- ⚠️ Store secrets in environment variables

## 📝 License

ISC

## 👨‍💻 Author

College Project - Employee Management System Backend
