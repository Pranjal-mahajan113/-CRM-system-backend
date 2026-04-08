const express = require("express");
const router = express.Router();
const {
  checkIn,
  checkOut,
  breakStart,
  breakEnd,
  getEmployee,
} = require("../controllers/attendanceController");

router.get("/:employeeId", getEmployee);
router.post("/checkin", checkIn);
router.post("/checkout", checkOut);
router.post("/break-start", breakStart);
router.post("/break-end", breakEnd);

module.exports = router;