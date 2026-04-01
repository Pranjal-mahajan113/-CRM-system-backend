const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    source: {
      type: String,
      default: "manual",
    },
    leadDate: {
      type: Date,
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    language: {
      type: String,
      required: true,
    },

    // 🔗 Assignment
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },

    // 📅 Dates
    assignedDate: {
      type: Date,
      default: Date.now,
    },

    scheduledDate: {
      type: Date,
      default: null,
    },
    originalType: {
      type: String,
      enum: ["hot", "warm", "cold"],
      default: "warm",
    },

    // 🔄 Status
    status: {
      type: String,
      enum: ["ongoing", "closed"],
      default: "ongoing",
    },

    // 🔥 Lead Type
    type: {
      type: String,
      enum: ["hot", "warm", "cold", "scheduled"],
      default: "warm",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Lead", leadSchema);
