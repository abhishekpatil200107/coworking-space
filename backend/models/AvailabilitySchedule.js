const mongoose = require("mongoose");

const dayScheduleSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
      required: true,
    },
    isOpen: { type: Boolean, default: true },
    openTime: { type: String, default: "09:00" },
    closeTime: { type: String, default: "18:00" },
  },
  { _id: false }
);

const availabilityScheduleSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
      unique: true,
    },
    timezone: { type: String, default: "Asia/Kolkata" },
    weekly: { type: [dayScheduleSchema], required: true },
    blockedDates: [
      {
        date: { type: Date, required: true },
        reason: { type: String, trim: true, maxlength: 160, default: "" },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("AvailabilitySchedule", availabilityScheduleSchema);
