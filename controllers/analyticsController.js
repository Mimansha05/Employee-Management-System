const analyticsService = require('../services/analyticsService');

const getEmployeesPerDepartment = async (req, res) => {
  try {
    const data = await analyticsService.getEmployeesPerDepartment();

    res.json({
      message: 'Employees per department analytics fetched successfully',
      data
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch employees per department analytics' });
  }
};

const getProjectDistribution = async (req, res) => {
  try {
    const data = await analyticsService.getProjectDistribution();

    res.json({
      message: 'Project distribution analytics fetched successfully',
      data
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch project distribution analytics' });
  }
};

const getHoursPerProject = async (req, res) => {
  try {
    const data = await analyticsService.getHoursPerProject();

    res.json({
      message: 'Hours per project analytics fetched successfully',
      data
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch hours per project analytics' });
  }
};

const getDepartmentLocations = async (req, res) => {
  try {
    const data = await analyticsService.getDepartmentLocations();

    res.json({
      message: 'Department locations analytics fetched successfully',
      data
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch department locations analytics' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const [summary, employeesPerDept, projectDistribution, hoursPerProject, locations] = await Promise.all([
      analyticsService.getDashboardSummary(),
      analyticsService.getEmployeesPerDepartment(),
      analyticsService.getProjectDistribution(),
      analyticsService.getHoursPerProject(),
      analyticsService.getDepartmentLocations()
    ]);

    res.json({
      summary,
      employeesPerDept,
      projectDistribution,
      hoursPerProject,
      locations
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

module.exports = {
  getEmployeesPerDepartment,
  getProjectDistribution,
  getHoursPerProject,
  getDepartmentLocations,
  getDashboard
};
