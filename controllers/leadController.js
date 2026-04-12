const Lead = require("../models/Lead");
const Employee = require("../models/Employee");
const Activity = require("../models/Activity");
const Admin = require("../models/Admin");
const fs = require("fs");
const path = require("path");

// ============================================
// 🔧 HELPER — Round Robin Assignment Logic
// ============================================
const assignEmployee = async (language) => {
  // 1. Us language ke active employees dhundo
  const employees = await Employee.find({
    language: language,
    isActive: true,
  });

  if (employees.length === 0) return null;

  // 2. Har employee ke leads count karo
  const employeeLeadCounts = await Promise.all(
    employees.map(async (emp) => {
      const count = await Lead.countDocuments({
        assignedTo: emp._id,
        status: "ongoing",
      });
      return { employee: emp, count };
    }),
  );

  // 3. Threshold check karo (3 leads per employee)
  const available = employeeLeadCounts.filter((e) => e.count < 3);

  if (available.length === 0) return null; // Sab full hain

  // 4. Sabse kam leads wale ko assign karo (Round Robin)
  available.sort((a, b) => a.count - b.count);
  return available[0].employee;
};

// ============================================
// ✅ Manual Lead Create
// ============================================
exports.createLead = async (req, res) => {
  try {
    const { name, email, source, leadDate, location, language } = req.body;

    // Employee assign karo
    const assignedEmployee = await assignEmployee(language);

    const lead = await Lead.create({
      name,
      email,
      source: source || "manual",
      leadDate,
      location,
      language,
      assignedTo: assignedEmployee ? assignedEmployee._id : null,
      assignedDate: assignedEmployee ? new Date() : null,
      status: "ongoing",
      type: "warm",
      originalType: "warm",
    });

    // Activity save karo
    const admin = await Admin.findOne();
    await Activity.create({
      message: assignedEmployee
        ? `Lead ${name} assigned to ${assignedEmployee.firstName} ${assignedEmployee.lastName}`
        : `Lead ${name} added but unassigned (no employee available)`,
      userId: admin._id,
      role: "admin",
      leadId: lead._id,
    });
    if (assignedEmployee) {
      await Activity.create({
        message: `You were assigned to new lead -${name}`,
        userId: assignedEmployee._id,
        role: "employee",
        leadId: lead._id,
      });
    }

    res.status(201).json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ CSV Upload
// ============================================
exports.uploadCSV = async (req, res) => {
  try {
    let body = "";

    // Stream se data lo
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", async () => {
      const lines = body.split("\n");
      const dataLines = lines.slice(1); // Header skip

      const results = [];
      for (const line of dataLines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        const [name, email, source, leadDate, location, language] =
          trimmed.split(",");

        if (!name || !email || !language) continue;

        results.push({
          name: name.trim(),
          email: email.trim(),
          source: source?.trim() || "csv",
          leadDate: leadDate ? new Date(leadDate.trim()) : new Date(),
          location: location?.trim() || "",
          language: language.trim(),
        });
      }

      // Leads assign aur save karo
      const admin = await Admin.findOne();
      const leads = await Promise.all(
        results.map(async (leadData) => {
          const assignedEmployee = await assignEmployee(leadData.language);
          const lead = await Lead.create({
            ...leadData,
            assignedTo: assignedEmployee?._id || null,
            assignedDate: assignedEmployee ? new Date() : null,
            status: "ongoing",
            type: "warm",
            originalType: "warm",
          });

          await Activity.create({
            message: assignedEmployee
              ? `Lead ${leadData.name} assigned to ${assignedEmployee.firstName}`
              : `Lead ${leadData.name} unassigned`,
            userId: admin._id,
            role: "admin",
            leadId: lead._id,
          });

          if (assignedEmployee) {
            await Activity.create({
              message: `You were assigned to new lead -${leadData.name}`,
              userId: assignedEmployee._id,
              role: "employee",
              leadId: lead._id,
            });
          }

          return lead;
        }),
      );

      res.status(201).json({
        message: `${leads.length} leads uploaded!`,
        leads,
      });
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ Get All Leads (Admin)
// ============================================
exports.getLeads = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 8;
    const skip = (page - 1) * limit;

    const total = await Lead.countDocuments();
    const leads = await Lead.find()
      .populate("assignedTo", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      leads,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ Get Employee Leads (Employee)
// ============================================
exports.getEmployeeLeads = async (req, res) => {
  try {
    const { employeeId } = req.params;

    const leads = await Lead.find({ assignedTo: employeeId }).sort({
      createdAt: -1,
    });

    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ Update Lead (Employee)
// ============================================
exports.updateLead = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, status, scheduledDate } = req.body;

    const lead = await Lead.findById(id);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    // Scheduled type hai toh date zaroori hai
    if (type === "scheduled" && !scheduledDate) {
      return res.status(400).json({ message: "Scheduled date required!" });
    }

    // Update karo
    if (type) lead.type = type;
    if (status) lead.status = status;
    if (scheduledDate) lead.scheduledDate = scheduledDate;

    await lead.save();
    // ✅ Activity - Status ke hisaab se alag message
    const employee = await Employee.findById(lead.assignedTo);
    if (status === "closed") {
      // ← Closed activity
      await Activity.create({
        message: `You Closed a deal today - ${lead.name}`,
        userId: employee?._id || null,
        role: "employee",
        leadId: lead._id,
      });
    } else {
      // ← Baaki updates
      await Activity.create({
        message: `Lead ${lead.name} updated to ${type || status}`,
        userId: employee?._id || null,
        role: "employee",
        leadId: lead._id,
      });
    }

    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ============================================
// ✅ Auto Close Scheduled Leads (Cron Job)
// ============================================
exports.autoCloseLeads = async () => {
  try {
    const now = new Date();

    const leads = await Lead.find({
      type: "scheduled",
      status: "ongoing",
      scheduledDate: { $lte: now },
    });

    await Promise.all(
      leads.map(async (lead) => {
        lead.status = "closed";
        await lead.save();

        await Activity.create({
          message: `Lead ${lead.name} auto closed after scheduled time`,
          userId: null,
          role: "admin",
          leadId: lead._id,
        });
      }),
    );

    console.log(`✅ ${leads.length} leads auto closed`);
  } catch (err) {
    console.log("Auto close error:", err.message);
  }
};
