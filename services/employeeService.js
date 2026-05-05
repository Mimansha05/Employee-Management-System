const db = require('../db');

const getEmployeeProjectAssignments = async () => {
  const query = `
    SELECT
      e.name AS employee_name,
      p.name AS project_name,
      w.hours
    FROM Employee e
    JOIN Works_On w ON e.employee_id = w.emp_id
    JOIN Project p ON w.project_id = p.project_id
    ORDER BY e.name, p.name
  `;

  return db.queryAsync(query);
};

const getEmployeeDependents = async () => {
  const query = `
    SELECT
      e.name AS employee_name,
      dep.dependent_name,
      dep.relationship
    FROM Employee e
    JOIN Dependent dep ON e.employee_id = dep.emp_id
    ORDER BY e.name, dep.dependent_name
  `;

  return db.queryAsync(query);
};

module.exports = {
  getEmployeeProjectAssignments,
  getEmployeeDependents
};
