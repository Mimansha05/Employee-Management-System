const db = require('../db');
const employeeService = require('../services/employeeService');

const queryAsync = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.query(query, params, (err, results) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(results);
    });
  });
};

/**
 * GET /employees
 * Fetch all employees with department and job details
 * Accessible by: Admin, HR
 */
const getAllEmployees = async (req, res) => {
  try {
    const { search = '', department_id } = req.query;
    const filters = [];
    const params = [];

    if (search.trim()) {
      filters.push('e.name LIKE ?');
      params.push(`%${search.trim()}%`);
    }

    if (department_id) {
      filters.push('e.department_id = ?');
      params.push(department_id);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const query = `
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
      ${whereClause}
      ORDER BY e.employee_id
    `;

    const results = await queryAsync(query, params);

    res.json({
      message: 'Employees fetched successfully',
      count: results.length,
      filters: {
        search: search.trim() || null,
        department_id: department_id || null
      },
      data: results
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
};

/**
 * POST /employees
 * Add a new employee
 * Accessible by: Admin only
 */
const addEmployee = (req, res) => {
  try {
    const { name, email, department_id, job_id, user_id, supervisor_id } = req.body;

    // Validate input
    if (!name || !email || !department_id || !job_id || !user_id) {
      return res.status(400).json({ 
        error: 'All fields (name, email, department_id, job_id, user_id) are required' 
      });
    }

    const hasSupervisor = supervisor_id !== undefined && supervisor_id !== null && supervisor_id !== '';
    const supervisorId = hasSupervisor ? Number(supervisor_id) : null;

    if (hasSupervisor && (!Number.isInteger(supervisorId) || supervisorId <= 0)) {
      return res.status(400).json({ error: 'supervisor_id must be a valid employee ID' });
    }

    Promise.all([
      queryAsync('SELECT department_id FROM Department WHERE department_id = ?', [department_id]),
      queryAsync('SELECT job_id FROM Job WHERE job_id = ?', [job_id]),
      queryAsync('SELECT user_id FROM User WHERE user_id = ?', [user_id]),
      queryAsync('SELECT employee_id FROM Employee WHERE email = ?', [email]),
      supervisorId
        ? queryAsync('SELECT employee_id FROM Employee WHERE employee_id = ?', [supervisorId])
        : Promise.resolve([])
    ])
      .then(([departmentRows, jobRows, userRows, emailRows, supervisorRows]) => {
        if (!departmentRows.length) {
          return res.status(400).json({ error: 'Invalid department ID' });
        }

        if (!jobRows.length) {
          return res.status(400).json({ error: 'Invalid job ID' });
        }

        if (!userRows.length) {
          return res.status(400).json({ error: 'Invalid user ID' });
        }

        if (emailRows.length) {
          return res.status(400).json({ error: 'Email already exists' });
        }

        if (supervisorId && !supervisorRows.length) {
          return res.status(400).json({ error: 'Invalid supervisor ID' });
        }

        const query = `
          INSERT INTO Employee (name, email, department_id, job_id, user_id, supervisor_id)
          VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(
          query,
          [name, email, department_id, job_id, user_id, supervisorId],
          (err, result) => {
            if (err) {
              console.error('Database error:', err);
              return res.status(500).json({ error: 'Failed to add employee' });
            }

            res.status(201).json({
              message: 'Employee added successfully',
              employeeId: result.insertId
            });
          }
        );
      })
      .catch((err) => {
        console.error('Database error:', err);
        res.status(500).json({ error: 'Failed to add employee' });
      });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * GET /employee-form-options
 * Returns valid IDs for department, job, and user fields
 * Accessible by: Admin only
 */
const getEmployeeFormOptions = async (req, res) => {
  try {
    const [departments, jobs, users] = await Promise.all([
      queryAsync('SELECT department_id, department_name FROM Department ORDER BY department_id'),
      queryAsync('SELECT job_id, job_title FROM Job ORDER BY job_id'),
      queryAsync('SELECT user_id, username FROM User ORDER BY user_id')
    ]);

    res.json({
      message: 'Form options fetched successfully',
      data: {
        departments,
        jobs,
        users
      }
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to load form options' });
  }
};

/**
 * GET /profile
 * Get logged-in user's profile information
 * Accessible by: All authenticated users
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const query = `
      SELECT 
        u.user_id,
        u.username,
        r.role_name,
        e.employee_id,
        e.name,
        e.email,
        e.supervisor_id,
        s.name AS supervisor_name,
        d.department_name,
        j.job_title
      FROM User u
      JOIN Role r ON u.role_id = r.role_id
      LEFT JOIN Employee e ON u.user_id = e.user_id
      LEFT JOIN Employee s ON e.supervisor_id = s.employee_id
      LEFT JOIN Department d ON e.department_id = d.department_id
      LEFT JOIN Job j ON e.job_id = j.job_id
      WHERE u.user_id = ?
    `;

    const results = await queryAsync(query, [userId]);

    if (!results.length) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = results[0];

    res.json({
      message: 'Profile fetched successfully',
      data: {
        user_id: user.user_id,
        username: user.username,
        name: user.name || user.username,
        email: user.email || null,
        role: user.role_name,
        department: user.department_name || null,
        job: user.job_title || null,
        employee: user.employee_id ? {
          employee_id: user.employee_id,
          name: user.name,
          email: user.email,
          supervisor_id: user.supervisor_id,
          supervisor_name: user.supervisor_name,
          department: user.department_name,
          job_title: user.job_title
        } : null
      }
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

/**
 * GET /departments
 * Returns all departments for employee filtering
 * Accessible by: Admin, HR
 */
const getDepartments = async (req, res) => {
  try {
    const departments = await queryAsync(
      'SELECT department_id, department_name FROM Department ORDER BY department_name'
    );

    res.json({
      message: 'Departments fetched successfully',
      data: departments
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch departments' });
  }
};

/**
 * POST /projects/:projectId/employees
 * Assigns an employee to a project or updates existing assigned hours
 * Accessible by: Admin, HR
 */
const assignEmployeeToProject = async (req, res) => {
  try {
    const projectId = Number(req.params.projectId);
    const employeeId = Number(req.body.employee_id || req.body.emp_id);
    const hours = Number(req.body.hours);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ error: 'Valid project ID is required' });
    }

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return res.status(400).json({ error: 'Valid employee_id is required' });
    }

    if (!Number.isFinite(hours) || hours < 0) {
      return res.status(400).json({ error: 'hours must be a non-negative number' });
    }

    const [employeeRows, projectRows] = await Promise.all([
      queryAsync('SELECT employee_id FROM Employee WHERE employee_id = ?', [employeeId]),
      queryAsync('SELECT project_id FROM Project WHERE project_id = ?', [projectId])
    ]);

    if (!employeeRows.length) {
      return res.status(400).json({ error: 'Invalid employee ID' });
    }

    if (!projectRows.length) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }

    await queryAsync(
      `
        INSERT INTO Works_On (emp_id, project_id, hours)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE hours = VALUES(hours)
      `,
      [employeeId, projectId, hours]
    );

    res.status(201).json({
      message: 'Employee assigned to project successfully',
      data: {
        employee_id: employeeId,
        project_id: projectId,
        hours
      }
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to assign employee to project' });
  }
};

/**
 * GET /employees-with-projects
 * Fetch employees and their project assignments
 * Accessible by: Admin, HR
 */
const getEmployeesWithProjects = async (req, res) => {
  try {
    const rows = await queryAsync(`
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
      ORDER BY e.employee_id, p.project_id
    `);

    const employees = [];
    const byEmployee = new Map();

    rows.forEach((row) => {
      if (!byEmployee.has(row.employee_id)) {
        const employee = {
          employee_id: row.employee_id,
          name: row.name,
          email: row.email,
          department_id: row.department_id,
          department_name: row.department_name,
          projects: []
        };

        byEmployee.set(row.employee_id, employee);
        employees.push(employee);
      }

      if (row.project_id) {
        byEmployee.get(row.employee_id).projects.push({
          project_id: row.project_id,
          name: row.project_name,
          location: row.location,
          hours: row.hours
        });
      }
    });

    res.json({
      message: 'Employees with projects fetched successfully',
      count: employees.length,
      data: employees
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch employees with projects' });
  }
};

/**
 * GET /employees/projects
 * Fetch employee/project assignment rows
 * Accessible by: Admin, HR
 */
const getEmployeeProjectAssignments = async (req, res) => {
  try {
    const data = await employeeService.getEmployeeProjectAssignments();

    res.json({
      message: 'Employee project assignments fetched successfully',
      count: data.length,
      data
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch employee project assignments' });
  }
};

/**
 * GET /employees/dependents
 * Fetch employee dependent rows
 * Accessible by: Admin, HR
 */
const getEmployeeDependents = async (req, res) => {
  try {
    const data = await employeeService.getEmployeeDependents();

    res.json({
      message: 'Employee dependents fetched successfully',
      count: data.length,
      data
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch employee dependents' });
  }
};

/**
 * GET /employees-with-dependents
 * Fetch employees and their dependents
 * Accessible by: Admin, HR
 */
const getEmployeesWithDependents = async (req, res) => {
  try {
    const rows = await queryAsync(`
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
      ORDER BY e.employee_id, dep.dependent_name
    `);

    const employees = [];
    const byEmployee = new Map();

    rows.forEach((row) => {
      if (!byEmployee.has(row.employee_id)) {
        const employee = {
          employee_id: row.employee_id,
          name: row.name,
          email: row.email,
          dependents: []
        };

        byEmployee.set(row.employee_id, employee);
        employees.push(employee);
      }

      if (row.dependent_name) {
        byEmployee.get(row.employee_id).dependents.push({
          dependent_name: row.dependent_name,
          sex: row.sex,
          bdate: row.bdate,
          relationship: row.relationship
        });
      }
    });

    res.json({
      message: 'Employees with dependents fetched successfully',
      count: employees.length,
      data: employees
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch employees with dependents' });
  }
};

/**
 * GET /departments-with-locations
 * Fetch departments and their stored locations
 * Accessible by: Admin, HR
 */
const getDepartmentsWithLocations = async (req, res) => {
  try {
    const rows = await queryAsync(`
      SELECT
        d.department_id,
        d.department_name,
        dl.location
      FROM Department d
      LEFT JOIN Dept_Locations dl ON d.department_id = dl.department_id
      ORDER BY d.department_id, dl.location
    `);

    const departments = [];
    const byDepartment = new Map();

    rows.forEach((row) => {
      if (!byDepartment.has(row.department_id)) {
        const department = {
          department_id: row.department_id,
          department_name: row.department_name,
          locations: []
        };

        byDepartment.set(row.department_id, department);
        departments.push(department);
      }

      if (row.location) {
        byDepartment.get(row.department_id).locations.push(row.location);
      }
    });

    res.json({
      message: 'Departments with locations fetched successfully',
      count: departments.length,
      data: departments
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch departments with locations' });
  }
};

/**
 * GET /stats
 * Returns basic employee statistics
 * Accessible by: All authenticated users
 */
const getStats = async (req, res) => {
  try {
    const [totalRows, departmentRows] = await Promise.all([
      queryAsync('SELECT COUNT(*) AS total_employees FROM Employee'),
      queryAsync(`
        SELECT d.department_name, COUNT(e.employee_id) AS employee_count
        FROM Department d
        LEFT JOIN Employee e ON d.department_id = e.department_id
        GROUP BY d.department_id, d.department_name
        ORDER BY d.department_name
      `)
    ]);

    res.json({
      message: 'Stats fetched successfully',
      data: {
        total_employees: totalRows[0]?.total_employees || 0,
        employees_per_department: departmentRows
      }
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

module.exports = {
  getAllEmployees,
  addEmployee,
  getProfile,
  getEmployeeFormOptions,
  getDepartments,
  getStats,
  assignEmployeeToProject,
  getEmployeesWithProjects,
  getEmployeeProjectAssignments,
  getEmployeeDependents,
  getEmployeesWithDependents,
  getDepartmentsWithLocations
};
