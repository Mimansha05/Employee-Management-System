-- =====================================================
-- EMPLOYEE MANAGEMENT SYSTEM - DATABASE SCHEMA
-- =====================================================

-- Create Role table
CREATE TABLE IF NOT EXISTS Role (
  role_id INT PRIMARY KEY AUTO_INCREMENT,
  role_name VARCHAR(50) UNIQUE NOT NULL
);

-- Create User table
CREATE TABLE IF NOT EXISTS User (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES Role(role_id)
);

-- Create Department table
CREATE TABLE IF NOT EXISTS Department (
  department_id INT PRIMARY KEY AUTO_INCREMENT,
  department_name VARCHAR(100) NOT NULL UNIQUE
);

-- Create Job table
CREATE TABLE IF NOT EXISTS Job (
  job_id INT PRIMARY KEY AUTO_INCREMENT,
  job_title VARCHAR(100) NOT NULL UNIQUE
);

-- Create Employee table
CREATE TABLE IF NOT EXISTS Employee (
  employee_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  department_id INT NOT NULL,
  job_id INT NOT NULL,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES Department(department_id),
  FOREIGN KEY (job_id) REFERENCES Job(job_id),
  FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE SET NULL
);

-- =====================================================
-- Create indexes for better query performance
-- =====================================================

CREATE INDEX idx_user_username ON User(username);
CREATE INDEX idx_user_role ON User(role_id);
CREATE INDEX idx_employee_department ON Employee(department_id);
CREATE INDEX idx_employee_job ON Employee(job_id);
CREATE INDEX idx_employee_user ON Employee(user_id);
