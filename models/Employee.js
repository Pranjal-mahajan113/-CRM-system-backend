const mongoose = require("mongoose");
const { breakStart, breakEnd } = require("../controllers/attendanceController");

const employeeSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      // NOTE: same as email (as per requirement)
    },

    language: {
      type: String,
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    // 🟢 Attendance
    checkInTime: {
      type: Date,
      default: null,
    },

    checkOutTime: {
      type: Date,
      default: null,
    },

    isCheckedIn: {
      type: Boolean,
      default: false,
    },

    // 🟡 Break system
    breakStart: {
      type: Date,
      default: null,
    },

    breakEnd: {
      type: Date,
      default: null,
    },

    isOnBreak: {
      type: Boolean,
      default: false,
    },

    // 🔵 Status (active employee)
    isActive: {
      type: Boolean,
      default: true,
    },
    breakHistory: [
      {
        breakStart: { type: Date },
        breakEnd: { type: Date },
        date: { type: Date },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Employee", employeeSchema);

// admin dashboard ko feed karega
// employee mobile app ko drive karega
// attendance system handle karega
