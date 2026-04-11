const Employee = require("../models/Employee");
const Activity = require("../models/Activity");

// ✅ Check In
exports.checkIn = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await Employee.findById(employeeId);

    if (employee.isCheckedIn) {
      return res.status(400).json({ message: "Already checked in!" });
    }

    employee.checkInTime = new Date();
    employee.isCheckedIn = true;
    await employee.save();

    await Activity.create({
      message: `${employee.firstName} checked in`,
      userId: employee._id,
      role: "employee",
    });

    res.json({ message: "Checked in!", employee });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Check Out
exports.checkOut = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await Employee.findById(employeeId);

    if (!employee.isCheckedIn) {
      return res.status(400).json({ message: "Not checked in!" });
    }
    if (employee.isOnBreak) {
      return res.status(400).json({ message: "End break first!" });
    }

    employee.checkOutTime = new Date();
    employee.isCheckedIn = false;
    await employee.save();

    await Activity.create({
      message: `${employee.firstName} checked out`,
      userId: employee._id,
      role: "employee",
    });

    res.json({ message: "Checked out!", employee });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Break Start
exports.breakStart = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await Employee.findById(employeeId);

    if (!employee.isCheckedIn) {
      return res.status(400).json({ message: "Check in first!" });
    }
    if (employee.isOnBreak) {
      return res.status(400).json({ message: "Already on break!" });
    }
    if (employee.breakEnd) {
      return res.status(400).json({ message: "Break already taken today!" });
    }

    employee.breakStart = new Date();
    employee.isOnBreak = true;
    await employee.save();

    res.json({ message: "Break started!", employee });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Break End
exports.breakEnd = async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await Employee.findById(employeeId);
    if (!employee.isOnBreak) {
      return res.status(400).json({ message: "No active break!" });
    }

    // employee.breakEnd = new Date();
    // employee.isOnBreak = false;
    // await employee.save();

    const breakRecord = {
      breakStart: employee.breakStart,
      breakEnd: new Date(),
      date: new Date(),
    };

    // ✅ History mein save karo
    employee.breakHistory.push(breakRecord);
    employee.breakEnd = new Date();
    employee.isOnBreak = false;
    await employee.save();

    res.json({ message: "Break ended!", employee });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Get Employee Data
exports.getEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const employee = await Employee.findById(employeeId).select("-password");
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Midnight Reset - Cron Job
exports.resetAttendance = async () => {
  try {
    await Employee.updateMany(
      {},
      {
        isCheckedIn: false,
        checkInTime: null,
        checkOutTime: null,
        isOnBreak: false,
        breakStart: null,
        breakEnd: null,
      },
    );
    console.log("✅ Attendance reset!");
  } catch (err) {
    console.log("Reset error:", err.message);
  }
};
