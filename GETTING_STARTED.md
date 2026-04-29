# 🚀 GETTING STARTED - Employee Management System Backend

## Quick Start Guide

Follow these steps to get your backend running in 5 minutes.

### Step 1: Prerequisites Check
Make sure you have installed:
- ✅ Node.js (v14+)
- ✅ MySQL (v5.7+)
- ✅ npm or yarn

### Step 2: Database Setup

1. **Create the database and tables:**

```sql
-- Login to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE employee_system;

-- Use the database
USE employee_system;

-- Run the schema file
source DATABASE_SCHEMA.sql;
```

2. **Insert sample data:**

```sql
source SAMPLE_DATA.sql;
```

### Step 3: Generate Password Hashes

Run the password generator to create hashes for test users:

```bash
node generatePasswords.js
```

This will output hashes that you can use in the database.

### Step 4: Install Dependencies

```bash
npm install
```

This installs:
- express (Web framework)
- mysql2 (Database driver)
- jsonwebtoken (JWT authentication)
- bcrypt (Password hashing)
- cors (Cross-origin support)

### Step 5: Configure Environment

1. **Create .env file:**

```bash
cp .env.example .env
```

2. **Update .env with your values:**

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=employee_system
PORT=5000
JWT_SECRET=your-secret-key-production
```

### Step 6: Start the Server

```bash
npm start
```

You should see:
```
✅ Connected to MySQL database: employee_system

╔════════════════════════════════════════╗
║  🎯 Employee Management System Backend  ║
║  📦 Server running on port 5000         ║
║  🔐 JWT Authentication enabled         ║
║  🗄️  MySQL Database connected          ║
╚════════════════════════════════════════╝
```

## 📚 Testing the API

### Option 1: Using Postman (Recommended)

1. **Import the collection:**
   - Open Postman
   - Click "Import" → Upload `Postman_Collection.json`

2. **Test workflow:**
   - Go to "Authentication" → "Admin Login"
   - Send the request
   - Copy the token from response
   - Go to any protected route (e.g., "Get All Employees")
   - Paste token in Authorization header
   - Send the request

### Option 2: Using cURL

**Step 1: Login and get token**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

**Response:**
```json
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

**Step 2: Use token to access protected routes**
```bash
curl -X GET http://localhost:5000/api/employees \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Option 3: Using Thunder Client (VS Code)

1. Install Thunder Client extension
2. Create a new request
3. Set method to POST
4. Enter URL: `http://localhost:5000/api/auth/login`
5. Add JSON body:
```json
{
  "username": "admin",
  "password": "admin123"
}
```

## 🔐 Test Credentials

Use these credentials to login and test different roles:

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin |
| hr_user | hr123 | HR |
| emp_user | emp123 | Employee |

## 📋 API Endpoints Summary

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | Public | User login |
| GET | /api/employees | Admin, HR | Get all employees |
| POST | /api/employees | Admin | Add new employee |
| GET | /api/profile | Authenticated | Get user profile |
| GET | / | Public | Health check |
| GET | /api/status | Public | API status |

## 🛠️ Troubleshooting

### Issue: "Connected to MySQL" but then "Connection Lost"

**Solution:** Check your database credentials in `.env`
```bash
# Verify MySQL is running
mysql -u root -p

# Check if employee_system database exists
USE employee_system;
SHOW TABLES;
```

### Issue: "Invalid token" or "Access denied"

**Solution:** Make sure you're using the correct token format
```
❌ Wrong:
Authorization: YOUR_TOKEN_HERE

✅ Correct:
Authorization: Bearer YOUR_TOKEN_HERE
```

### Issue: 403 Forbidden when accessing /employees

**Solution:** You're logged in with wrong role
- Try logging in as `admin` or `hr_user`
- Employee role doesn't have access to GET /employees

### Issue: Can't add employee (403 error)

**Solution:** Only Admin can add employees
- Use `admin` username to login
- HR role cannot add employees

## 📁 Project Structure Explained

```
employee-backend/
├── middleware/
│   └── authMiddleware.js        # JWT verification & authorization
├── controllers/
│   ├── authController.js        # Login logic
│   └── employeeController.js    # Employee CRUD operations
├── routes/
│   ├── auth.js                  # Auth routes
│   └── employee.js              # Employee routes
├── db.js                        # Database connection
├── server.js                    # Main application
├── package.json                 # Dependencies
├── .env.example                 # Environment template
├── DATABASE_SCHEMA.sql          # Database structure
├── SAMPLE_DATA.sql              # Test data
├── generatePasswords.js         # Password hashing utility
├── Postman_Collection.json      # API tests
└── README.md                    # Full documentation
```

## 🚀 Production Deployment

Before deploying to production:

1. **Change JWT_SECRET** in .env to a strong random string
2. **Use HTTPS** instead of HTTP
3. **Set NODE_ENV** to production
4. **Use environment variables** for all sensitive data
5. **Enable database backups**
6. **Setup error logging**
7. **Rate limiting** on login endpoint
8. **CORS configuration** for your domain

Example production .env:
```env
DB_HOST=prod-db.example.com
DB_USER=prod_user
DB_PASSWORD=$(some_secure_password)
DB_NAME=employee_system
PORT=5000
NODE_ENV=production
JWT_SECRET=$(strong_random_secret)
CORS_ORIGIN=https://yourfrontend.com
```

## 💡 Next Steps

1. **Connect Frontend:** Update CORS_ORIGIN to your frontend URL
2. **Add More Features:** 
   - Update employee details
   - Delete employee (Admin only)
   - Department management
   - Password reset functionality
3. **Enhanced Security:**
   - Rate limiting
   - Request validation
   - SQL injection prevention
   - CSRF tokens
4. **Testing:**
   - Unit tests with Jest
   - Integration tests
   - API documentation with Swagger

## ❓ Need Help?

- Check `README.md` for detailed API documentation
- Review code comments in source files
- Run `node generatePasswords.js` if you need new password hashes
- Check MySQL logs: `tail -f /var/log/mysql/error.log`

---

**Happy Coding! 🎉**
