-- =====================================================
-- EMPLOYEE MANAGEMENT SYSTEM - DATABASE SCHEMA
-- Full ER schema used by the Express backend
-- =====================================================

CREATE TABLE IF NOT EXISTS Role (
  role_id INT PRIMARY KEY AUTO_INCREMENT,
  role_name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS User (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES Role(role_id)
);

CREATE TABLE IF NOT EXISTS Department (
  department_id INT PRIMARY KEY AUTO_INCREMENT,
  department_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS Job (
  job_id INT PRIMARY KEY AUTO_INCREMENT,
  job_title VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS Employee (
  employee_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  department_id INT NOT NULL,
  job_id INT NOT NULL,
  user_id INT,
  supervisor_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES Department(department_id),
  FOREIGN KEY (job_id) REFERENCES Job(job_id),
  FOREIGN KEY (user_id) REFERENCES User(user_id) ON DELETE SET NULL,
  FOREIGN KEY (supervisor_id) REFERENCES Employee(employee_id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS Project (
  project_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100),
  department_id INT NOT NULL,
  FOREIGN KEY (department_id) REFERENCES Department(department_id)
);

CREATE TABLE IF NOT EXISTS Works_On (
  emp_id INT NOT NULL,
  project_id INT NOT NULL,
  hours DECIMAL(5,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (emp_id, project_id),
  FOREIGN KEY (emp_id) REFERENCES Employee(employee_id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES Project(project_id) ON DELETE CASCADE,
  CHECK (hours >= 0)
);

CREATE TABLE IF NOT EXISTS Dependent (
  emp_id INT NOT NULL,
  dependent_name VARCHAR(100) NOT NULL,
  sex CHAR(1),
  bdate DATE,
  relationship VARCHAR(50),
  PRIMARY KEY (emp_id, dependent_name),
  FOREIGN KEY (emp_id) REFERENCES Employee(employee_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Dept_Locations (
  department_id INT NOT NULL,
  location VARCHAR(100) NOT NULL,
  PRIMARY KEY (department_id, location),
  FOREIGN KEY (department_id) REFERENCES Department(department_id) ON DELETE CASCADE
);

-- =====================================================
-- Indexes for filtering and joins
-- =====================================================

CREATE INDEX idx_user_username ON User(username);
CREATE INDEX idx_user_role ON User(role_id);
CREATE INDEX idx_employee_department ON Employee(department_id);
CREATE INDEX idx_employee_job ON Employee(job_id);
CREATE INDEX idx_employee_user ON Employee(user_id);
CREATE INDEX idx_employee_supervisor ON Employee(supervisor_id);
CREATE INDEX idx_project_department ON Project(department_id);
CREATE INDEX idx_works_on_project ON Works_On(project_id);
