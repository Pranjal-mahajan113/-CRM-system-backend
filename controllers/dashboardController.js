const Lead = require("../models/Lead");
const Employee = require("../models/Employee");
const Activity = require("../models/Activity");

// ============================================
// ✅ Dashboard Stats (4 Cards)
// ============================================
exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Unassigned Leads
    const unassignedLeads = await Lead.countDocuments({
      assignedTo: null,
    });

    // 2. Assigned This Week (Last 7 days)
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const assignedThisWeek = await Lead.countDocuments({
      assignedDate: { $gte: lastWeek },
      assignedTo: { $ne: null },
    });

    // 3. Active Salespeople
    const activeSalespeople = await Employee.countDocuments({
      isActive: true,
    });

    // 4. Conversion Rate
    const totalAssigned = await Lead.countDocuments({
      assignedTo: { $ne: null },
    });
    const closedLeads = await Lead.countDocuments({
      status: "closed",
    });
    const conversionRate =
      totalAssigned > 0 ? ((closedLeads / totalAssigned) * 100).toFixed(2) : 0;

    res.json({
      unassignedLeads,
      assignedThisWeek,
      activeSalespeople,
      conversionRate,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ Sales Graph (Last 2 Weeks)
// ============================================
exports.getGraphData = async (req, res) => {
  try {
    const result = [];

    // Last 14 days ka data
    for (let i = 13; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      // Us din ka start aur end
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      // Us din kitne leads assign hue
      const assigned = await Lead.countDocuments({
        assignedDate: { $gte: startOfDay, $lte: endOfDay },
        assignedTo: { $ne: null },
      });

      // Us din kitne leads close hue
      const closed = await Lead.countDocuments({
        updatedAt: { $gte: startOfDay, $lte: endOfDay },
        status: "closed",
      });

      // Conversion rate us din ka
      const rate = assigned > 0 ? ((closed / assigned) * 100).toFixed(2) : 0;

      result.push({
        date: startOfDay.toISOString().split("T")[0], // "2024-03-01"
        assigned,
        closed,
        conversionRate: parseFloat(rate),
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ Recent Activity (Last 7)
// ============================================
exports.getRecentActivity = async (req, res) => {
  try {
    const activities = await Activity.find().sort({ createdAt: -1 }).limit(7);

    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ Active Employees List
// ============================================
exports.getActiveEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ isActive: true })
      .select("-password")
      .sort({ createdAt: -1 });

    // Har employee ke leads count karo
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
          _id: emp._id,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          language: emp.language,
          location: emp.location,
          isActive: emp.isActive,
          assignedLeads,
          closedLeads,
        };
      }),
    );

    res.json(employeesWithStats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Employee ki apni activity
exports.getEmployeeActivity = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const activities = await Activity.find({
      userId: employeeId,
      role: "employee",
      leadId: { $ne: null },
    })
      .sort({ createdAt: -1 })
      .limit(7);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
