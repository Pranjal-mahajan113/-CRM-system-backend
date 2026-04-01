require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { seedAdmin } = require("./controllers/adminController");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to Database
connectDB();

// Seed Admin
seedAdmin();

const employeeRoutes = require("./routes/employeeRoutes");
app.use("/api/employees", employeeRoutes);

app.get("/", (req, res) => {
  res.json({ message: "CRM API Running 🚀" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
