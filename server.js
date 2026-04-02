require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { seedAdmin } = require("./controllers/adminController");
const authRoutes = require("./routes/authRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const leadRoutes = require("./routes/leadRoutes");
const { autoCloseLeads } = require("./controllers/leadController");
const dashboardRoutes = require("./routes/dashboardRoutes");
const adminRoutes = require("./routes/adminRoutes")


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
app.use("/api/dashboard",dashboardRoutes)
app.use("/api/settings",adminRoutes)

// Auto close - har 1 minute
setInterval(autoCloseLeads, 60 * 1000);

app.get("/", (req, res) => {
  res.json({ message: "CRM API Running 🚀" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
