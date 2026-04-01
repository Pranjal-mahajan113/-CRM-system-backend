const express = require("express");
const router = express.Router();
const {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  bulkDeleteEmployees,
} = require("../controllers/employeeController");

router.get("/", getEmployees);
router.post("/", createEmployee);
router.put("/:id", updateEmployee);
router.delete("/bulk", bulkDeleteEmployees);
router.delete("/:id", deleteEmployee);

module.exports = router;