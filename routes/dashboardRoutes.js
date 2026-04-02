const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getGraphData,
  getRecentActivity,
  getActiveEmployees,
} = require("../controllers/dashboardController");

router.get("/stats", getDashboardStats);
router.get("/graph", getGraphData);
router.get("/activity", getRecentActivity);
router.get("/active-employees", getActiveEmployees);

module.exports = router;