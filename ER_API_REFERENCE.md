# Full ER Schema API Reference

This backend uses Express routes in `routes/employee.js`, controller handlers in
`controllers/employeeController.js`, and the shared MySQL pool in `db.js`.

All routes below are mounted under `/api` and require a valid JWT. Admin and HR
can access the ER relationship routes. Creating employees is Admin-only.

## Database Connection Change

`db.js` exports a MySQL connection pool instead of a single connection:

```js
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "mimo",
  database: process.env.DB_NAME || "employee_system",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0
});
```

The pool still supports `db.query(...)`, so existing controllers continue to work.

## Employee APIs

### GET `/api/employees`

Fetches employees with department, job, and supervisor details.

SQL:

```sql
SELECT
  e.employee_id,
  e.name,
  e.email,
  e.department_id,
  d.department_name,
  e.job_id,
  j.job_title,
  e.user_id,
  e.supervisor_id,
  s.name AS supervisor_name
FROM Employee e
JOIN Department d ON e.department_id = d.department_id
JOIN Job j ON e.job_id = j.job_id
LEFT JOIN Employee s ON e.supervisor_id = s.employee_id
ORDER BY e.employee_id;
```

Optional filters: `?search=John&department_id=1`

Example response:

```json
{
  "message": "Employees fetched successfully",
  "count": 1,
  "filters": {
    "search": "John",
    "department_id": "1"
  },
  "data": [
    {
      "employee_id": 1,
      "name": "John Doe",
      "email": "john.doe@company.com",
      "department_id": 1,
      "department_name": "IT",
      "job_id": 1,
      "job_title": "Software Engineer",
      "user_id": 3,
      "supervisor_id": 2,
      "supervisor_name": "Jane Smith"
    }
  ]
}
```

### POST `/api/employees`

Creates an employee. `supervisor_id` is optional and is validated before insert.

Request:

```json
{
  "name": "Asha Rao",
  "email": "asha.rao@company.com",
  "department_id": 1,
  "job_id": 1,
  "user_id": 4,
  "supervisor_id": 2
}
```

Validation SQL:

```sql
SELECT department_id FROM Department WHERE department_id = ?;
SELECT job_id FROM Job WHERE job_id = ?;
SELECT user_id FROM User WHERE user_id = ?;
SELECT employee_id FROM Employee WHERE email = ?;
SELECT employee_id FROM Employee WHERE employee_id = ?;
```

Insert SQL:

```sql
INSERT INTO Employee (name, email, department_id, job_id, user_id, supervisor_id)
VALUES (?, ?, ?, ?, ?, ?);
```

Example response:

```json
{
  "message": "Employee added successfully",
  "employeeId": 5
}
```

## Project Assignment APIs

### POST `/api/projects/:projectId/employees`

Assigns an employee to a project. If the assignment already exists, the route
updates the assigned hours.

Request:

```json
{
  "employee_id": 1,
  "hours": 12.5
}
```

Validation SQL:

```sql
SELECT employee_id FROM Employee WHERE employee_id = ?;
SELECT project_id FROM Project WHERE project_id = ?;
```

Assignment SQL:

```sql
INSERT INTO Works_On (emp_id, project_id, hours)
VALUES (?, ?, ?)
ON DUPLICATE KEY UPDATE hours = VALUES(hours);
```

Example response:

```json
{
  "message": "Employee assigned to project successfully",
  "data": {
    "employee_id": 1,
    "project_id": 3,
    "hours": 12.5
  }
}
```

## Join APIs

### GET `/api/employees-with-projects`

Fetches each employee and the projects they work on.

SQL:

```sql
SELECT
  e.employee_id,
  e.name,
  e.email,
  e.department_id,
  d.department_name,
  p.project_id,
  p.name AS project_name,
  p.location,
  w.hours
FROM Employee e
JOIN Department d ON e.department_id = d.department_id
LEFT JOIN Works_On w ON e.employee_id = w.emp_id
LEFT JOIN Project p ON w.project_id = p.project_id
ORDER BY e.employee_id, p.project_id;
```

Example response:

```json
{
  "message": "Employees with projects fetched successfully",
  "count": 1,
  "data": [
    {
      "employee_id": 1,
      "name": "John Doe",
      "email": "john.doe@company.com",
      "department_id": 1,
      "department_name": "IT",
      "projects": [
        {
          "project_id": 3,
          "name": "Payroll System",
          "location": "Bangalore",
          "hours": "12.50"
        }
      ]
    }
  ]
}
```

### GET `/api/employees-with-dependents`

Fetches each employee and their dependents.

SQL:

```sql
SELECT
  e.employee_id,
  e.name,
  e.email,
  dep.dependent_name,
  dep.sex,
  dep.bdate,
  dep.relationship
FROM Employee e
LEFT JOIN Dependent dep ON e.employee_id = dep.emp_id
ORDER BY e.employee_id, dep.dependent_name;
```

Example response:

```json
{
  "message": "Employees with dependents fetched successfully",
  "count": 1,
  "data": [
    {
      "employee_id": 1,
      "name": "John Doe",
      "email": "john.doe@company.com",
      "dependents": [
        {
          "dependent_name": "Sam Doe",
          "sex": "M",
          "bdate": "2015-08-20T00:00:00.000Z",
          "relationship": "Son"
        }
      ]
    }
  ]
}
```

### GET `/api/departments-with-locations`

Fetches each department and its multi-valued locations.

SQL:

```sql
SELECT
  d.department_id,
  d.department_name,
  dl.location
FROM Department d
LEFT JOIN Dept_Locations dl ON d.department_id = dl.department_id
ORDER BY d.department_id, dl.location;
```

Example response:

```json
{
  "message": "Departments with locations fetched successfully",
  "count": 1,
  "data": [
    {
      "department_id": 1,
      "department_name": "IT",
      "locations": ["Bangalore", "Hyderabad"]
    }
  ]
}
```

## Required Schema Objects

`DATABASE_SCHEMA.sql` now includes:

```sql
Employee.supervisor_id -> Employee.employee_id
Project.department_id -> Department.department_id
Works_On.emp_id -> Employee.employee_id
Works_On.project_id -> Project.project_id
Dependent.emp_id -> Employee.employee_id
Dept_Locations.department_id -> Department.department_id
```

The backend validates `Employee`, `Project`, `Department`, `Job`, and `User`
references before insert/update operations so foreign-key errors are returned as
simple API validation messages whenever possible.
