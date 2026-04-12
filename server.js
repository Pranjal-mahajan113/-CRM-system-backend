require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
const connectDB = require("./config/db");
const { seedAdmin } = require("./controllers/adminController");
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const leadRoutes = require("./routes/leadRoutes");
const { autoCloseLeads } = require("./controllers/leadController");
const dashboardRoutes = require("./routes/dashboardRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { resetAttendance } = require("./controllers/attendanceController");
const attendanceRoutes = require("./routes/attendanceRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to Database
connectDB();

// Seed Admin
seedAdmin();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/settings", adminRoutes);
app.use("/api/attendance", attendanceRoutes);

// Auto close - har 1 minute
setInterval(autoCloseLeads, 60 * 1000);
// Midnight reset - har din 12:00 AM
cron.schedule("0 0 * * *", () => {
  console.log("🔄 Midnight reset...");
  resetAttendance();
});
// temporarily check:
// setTimeout(async () => {
//   await resetAttendance();
//   console.log("Manual reset done!");
// }, 5000); // 5 seconds baad

app.get("/", (req, res) => {
  res.json({ message: "CRM API Running 🚀" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
