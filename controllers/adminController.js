const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");

// Admin seed - ek baar chalega
const seedAdmin = async () => {
  try {
    const existing = await Admin.findOne({ email: "admin@crm.com" });
    if (!existing) {
      const hashed = await bcrypt.hash("admin123", 10);
      await Admin.create({
        firstName: "Super",
        lastName: "Admin",
        email: "admin@crm.com",
        password: hashed,
      });
      console.log("✅ Admin seeded!");
    }
  } catch (err) {
    console.log("Admin seed error:", err.message);
  }
};

module.exports = { seedAdmin };