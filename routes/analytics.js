const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const { verifyToken, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get(
  '/analytics/employees-per-department',
  verifyToken,
  authorize(['Admin', 'HR']),
  analyticsController.getEmployeesPerDepartment
);

router.get(
  '/analytics/project-distribution',
  verifyToken,
  authorize(['Admin', 'HR']),
  analyticsController.getProjectDistribution
);

router.get(
  '/analytics/hours-per-project',
  verifyToken,
  authorize(['Admin', 'HR']),
  analyticsController.getHoursPerProject
);

router.get(
  '/analytics/department-locations',
  verifyToken,
  authorize(['Admin', 'HR']),
  analyticsController.getDepartmentLocations
);

router.get(
  '/dashboard',
  verifyToken,
  authorize(['Admin', 'HR']),
  analyticsController.getDashboard
);

module.exports = router;
