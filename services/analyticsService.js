const db = require('../db');

const getEmployeesPerDepartment = async () => {
  const query = `
    SELECT
      d.department_name,
      COUNT(e.employee_id) AS employee_count
    FROM Department d
    LEFT JOIN Employee e ON d.department_id = e.department_id
    GROUP BY d.department_id, d.department_name
    ORDER BY employee_count DESC, d.department_name
  `;

  return db.queryAsync(query);
};

const getProjectDistribution = async () => {
  const query = `
    SELECT
      p.name AS project_name,
      COUNT(w.emp_id) AS assignment_count
    FROM Project p
    LEFT JOIN Works_On w ON p.project_id = w.project_id
    GROUP BY p.project_id, p.name
    ORDER BY assignment_count DESC, p.name
  `;

  return db.queryAsync(query);
};

const getHoursPerProject = async () => {
  const query = `
    SELECT
      p.name AS project_name,
      COALESCE(SUM(w.hours), 0) AS total_hours
    FROM Project p
    LEFT JOIN Works_On w ON p.project_id = w.project_id
    GROUP BY p.project_id, p.name
    ORDER BY total_hours DESC, p.name
  `;

  return db.queryAsync(query);
};

const getDepartmentLocations = async () => {
  const query = `
    SELECT
      d.department_name,
      COUNT(dl.location) AS location_count
    FROM Department d
    LEFT JOIN Dept_Locations dl ON d.department_id = dl.department_id
    GROUP BY d.department_id, d.department_name
    ORDER BY location_count DESC, d.department_name
  `;

  return db.queryAsync(query);
};

const getDashboardSummary = async () => {
  const query = `
    SELECT
      (SELECT COUNT(*) FROM Employee) AS employees,
      (SELECT COUNT(*) FROM Department) AS departments,
      (SELECT COUNT(*) FROM Project) AS projects,
      (SELECT COUNT(*) FROM Works_On) AS assignments
  `;

  const [row] = await db.queryAsync(query);

  return {
    employees: row.employees || 0,
    departments: row.departments || 0,
    projects: row.projects || 0,
    assignments: row.assignments || 0
  };
};

module.exports = {
  getEmployeesPerDepartment,
  getProjectDistribution,
  getHoursPerProject,
  getDepartmentLocations,
  getDashboardSummary
};
