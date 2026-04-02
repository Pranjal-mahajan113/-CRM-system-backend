const express = require("express");
const router = express.Router();
const { getAdmin, updateAdmin } = require("../controllers/adminController");

router.get("/", getAdmin);
router.put("/", updateAdmin);

module.exports = router;