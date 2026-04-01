const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    role: {
      type: String,
      enum: ["admin", "employee"],
      required:true,
    },

    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lead",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);