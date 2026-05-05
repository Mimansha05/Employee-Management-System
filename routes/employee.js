const express = require('express');
const employeeController = require('../controllers/employeeController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /employees
 * Fetch all employees
 * Protected: Requires authentication
 * Roles: Admin, HR
 */
router.get(
  '/employees',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.getAllEmployees
);

router.get(
  '/departments',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.getDepartments
);

router.get(
  '/departments-with-locations',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.getDepartmentsWithLocations
);

router.get(
  '/employees-with-projects',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.getEmployeesWithProjects
);

router.get(
  '/employees/projects',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.getEmployeeProjectAssignments
);

router.get(
  '/employees/dependents',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.getEmployeeDependents
);

router.get(
  '/employees-with-dependents',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.getEmployeesWithDependents
);

router.post(
  '/projects/:projectId/employees',
  verifyToken,
  authorize(['Admin', 'HR']),
  employeeController.assignEmployeeToProject
);

/**
 * POST /employees
 * Add a new employee
 * Protected: Requires authentication
 * Roles: Admin only
 */
router.post(
  '/employees',
  verifyToken,
  authorize(['Admin']),
  employeeController.addEmployee
);

router.get(
  '/employee-form-options',
  verifyToken,
  authorize(['Admin']),
  employeeController.getEmployeeFormOptions
);

/**
 * GET /profile
 * Get logged-in user's profile
 * Protected: Requires authentication
 * Roles: All authenticated users
 */
router.get(
  '/profile',
  verifyToken,
  employeeController.getProfile
);

router.get(
  '/stats',
  verifyToken,
  employeeController.getStats
);

module.exports = router;
