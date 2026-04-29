const db = require('../db');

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
        e.user_id
      FROM Employee e
      JOIN Department d ON e.department_id = d.department_id
      JOIN Job j ON e.job_id = j.job_id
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
    const { name, email, department_id, job_id, user_id } = req.body;

    // Validate input
    if (!name || !email || !department_id || !job_id || !user_id) {
      return res.status(400).json({ 
        error: 'All fields (name, email, department_id, job_id, user_id) are required' 
      });
    }

    Promise.all([
      queryAsync('SELECT department_id FROM Department WHERE department_id = ?', [department_id]),
      queryAsync('SELECT job_id FROM Job WHERE job_id = ?', [job_id]),
      queryAsync('SELECT user_id FROM User WHERE user_id = ?', [user_id]),
      queryAsync('SELECT employee_id FROM Employee WHERE email = ?', [email])
    ])
      .then(([departmentRows, jobRows, userRows, emailRows]) => {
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

        const query = `
          INSERT INTO Employee (name, email, department_id, job_id, user_id)
          VALUES (?, ?, ?, ?, ?)
        `;

        db.query(
          query,
          [name, email, department_id, job_id, user_id],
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
        d.department_name,
        j.job_title
      FROM User u
      JOIN Role r ON u.role_id = r.role_id
      LEFT JOIN Employee e ON u.user_id = e.user_id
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
  getStats
};
