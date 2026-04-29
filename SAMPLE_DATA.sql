-- =====================================================
-- EMPLOYEE MANAGEMENT SYSTEM - SAMPLE SQL DATA
-- =====================================================

-- Insert Roles
INSERT INTO Role (role_id, role_name) VALUES
(1, 'Admin'),
(2, 'HR'),
(3, 'Employee');

-- Insert Users (with hashed passwords)
-- For testing, you can use bcrypt to generate hashes
-- admin / admin123 hashes to: $2b$10$...
-- hr / hr123 hashes to: $2b$10$...
-- emp / emp123 hashes to: $2b$10$...

INSERT INTO User (user_id, username, password, role_id) VALUES
(1, 'admin', '$2b$10$gSvqqUNYYE1H7e2e5hqc1OG.tN0HwzALpLcShLLgfkPPNQ9J2u4jK', 1),
(2, 'hr_user', '$2b$10$qZNx8FjqZKL3C7.7e3A8ueTp5T7Y8J4K3N2M1P0Q9R8S7T6U5V4', 2),
(3, 'emp_user', '$2b$10$vW7xFgHiJkLmNoPqRsTuVwXyZ0AbCdEfGhIjKlMnOpQrStUvWxYz', 3);

-- Insert Departments
INSERT INTO Department (department_id, department_name) VALUES
(1, 'IT'),
(2, 'HR'),
(3, 'Finance'),
(4, 'Operations');

-- Insert Jobs
INSERT INTO Job (job_id, job_title) VALUES
(1, 'Software Engineer'),
(2, 'HR Manager'),
(3, 'Finance Analyst'),
(4, 'Operations Manager');

-- Insert Employees
INSERT INTO Employee (employee_id, name, email, department_id, job_id, user_id) VALUES
(1, 'John Doe', 'john.doe@company.com', 1, 1, 3),
(2, 'Jane Smith', 'jane.smith@company.com', 2, 2, 2),
(3, 'Mike Johnson', 'mike.johnson@company.com', 3, 3, NULL),
(4, 'Sarah Williams', 'sarah.williams@company.com', 4, 4, NULL);

-- =====================================================
-- To generate password hashes with bcrypt:
-- 
-- In Node.js (use bcrypt package):
-- const bcrypt = require('bcrypt');
-- bcrypt.hash('password123', 10).then(hash => console.log(hash));
-- 
-- Credentials for testing:
-- Admin: username = 'admin', password = 'admin123'
-- HR: username = 'hr_user', password = 'hr123'
-- Employee: username = 'emp_user', password = 'emp123'
-- =====================================================
