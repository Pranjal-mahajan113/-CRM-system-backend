const Employee = require("../models/Employee");
const bcrypt = require("bcryptjs");
const Activity = require("../models/Activity");
const Lead = require("../models/Lead");
const Admin = require("../models/Admin");

// ✅ Get All Employees
exports.getEmployees = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 8;
    const skip = (page - 1) * limit;

    const total = await Employee.countDocuments();
    const employees = await Employee.find()
      .select("-password")

      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // ✅ Leads count
    const employeesWithStats = await Promise.all(
      employees.map(async (emp) => {
        const assignedLeads = await Lead.countDocuments({
          assignedTo: emp._id,
        });
        const closedLeads = await Lead.countDocuments({
          assignedTo: emp._id,
          status: "closed",
        });
        return {
          ...emp.toObject(),
          assignedLeads,
          closedLeads,
        };
      }),
    );

    res.json({
      employees:employeesWithStats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Create Employee
exports.createEmployee = async (req, res) => {
  try {
    const { firstName, lastName, email, location, language } = req.body;

    // Already exist karta hai?
    const existing = await Employee.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Employee already exists" });
    }

    // Password = Email
    const hashedPassword = await bcrypt.hash(email, 10);

    const employee = await Employee.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      location,
      language,
    });
    // ✅ Admin ka ID lo
    const admin = await Admin.findOne();

    // Activity save karo
    await Activity.create({
      message: `New employee ${firstName} ${lastName} created`,
      userId: admin._id,
      role: "admin",
    });

    const { password, ...employeeData } = employee.toObject();
    res.status(201).json(employeeData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Update Employee
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Employee.findByIdAndUpdate(id, req.body, {
      new: true,
    }).select("-password");
    if (!updated) {
      return res.status(404).json({ message: "Employee not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Delete Employee
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    // Check karo koi lead assigned hai?
    const assignedLeads = await Lead.countDocuments({ assignedTo: id });
    if (assignedLeads > 0) {
      return res.status(400).json({
        message: "Cannot delete! Employee has assigned leads.",
      });
    }

    await Employee.findByIdAndDelete(id);
    res.json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Bulk Delete
exports.bulkDeleteEmployees = async (req, res) => {
  try {
    const { ids } = req.body;

    // Check karo kisi ka bhi lead assigned hai?
    const assignedLeads = await Lead.countDocuments({
      assignedTo: { $in: ids },
    });
    if (assignedLeads > 0) {
      return res.status(400).json({
        message: "Some employees have assigned leads!",
      });
    }

    await Employee.deleteMany({ _id: { $in: ids } });
    res.json({ message: "Employees deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


