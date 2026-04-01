const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Sirf Employee check karo
    const employee = await Employee.findOne({ email });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    // Password verify karo
    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid password" });
    }

    return res.json({
      role: "employee",
      user: employee,
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
