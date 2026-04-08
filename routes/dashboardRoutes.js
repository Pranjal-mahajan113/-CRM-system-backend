const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getGraphData,
  getRecentActivity,
  getActiveEmployees,
  getEmployeeActivity,
} = require("../controllers/dashboardController");

router.get("/stats", getDashboardStats);
router.get("/graph", getGraphData);
router.get("/activity", getRecentActivity);
router.get("/active-employees", getActiveEmployees);
router.get("/activity/employee/:employeeId", getEmployeeActivity);

module.exports = router;
