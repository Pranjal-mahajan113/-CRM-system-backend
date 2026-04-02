const express = require("express");
const router = express.Router();
const {
  createLead,
  uploadCSV,
  getLeads,
  getEmployeeLeads,
  updateLead,
} = require("../controllers/leadController");

router.get("/", getLeads);
router.post("/manual", createLead);
router.post("/csv", uploadCSV);
router.get("/employee/:employeeId", getEmployeeLeads);
router.patch("/:id", updateLead);

module.exports = router;