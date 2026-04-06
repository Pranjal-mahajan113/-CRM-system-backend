const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");

const seedAdmin = async () => {
  try {
    const existing = await Admin.findOne({ email: "admin@gmail.com" });
    if (!existing) {
      const hashed = await bcrypt.hash("admin123", 10);
      await Admin.create({
        firstName: "test",
        lastName: "admin",
        email: "admin@gmail.com",
        password: hashed,
      });
      console.log("✅ Admin seeded!");
    }
  } catch (err) {
    console.log("Admin seed error:", err.message);
  }
};

// Get Admin
const getAdmin = async (req, res) => {
  try {
    const admin = await Admin.findOne().select("-password");
    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Admin
const updateAdmin = async (req, res) => {
  try {
    const { firstName, lastName, password, confirmPassword } = req.body;
    const admin = await Admin.findOne();

    if (firstName) admin.firstName = firstName;
    if (lastName) admin.lastName = lastName;

    if (password && confirmPassword) {
      if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords do not match!" });
      }
      admin.password = await bcrypt.hash(password, 10);
    }

    await admin.save();
    const { password: pwd, ...adminData } = admin.toObject();
    res.json(adminData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { seedAdmin,getAdmin,updateAdmin };
