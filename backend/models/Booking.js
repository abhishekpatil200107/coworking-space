const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    // =================================================
    // WORKSPACE
    // =================================================
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    // =================================================
    // USER WHO MADE THE BOOKING
    // =================================================
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // =================================================
    // SPACE OWNER
    // =================================================
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // =================================================
    // BOOKING DATES
    // =================================================
    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    // =================================================
    // BOOKING TYPE
    // =================================================
    bookingType: {
      type: String,
      enum: [
        "DAILY",
        "WEEKLY",
        "MONTHLY",
      ],
      required: true,
    },

    // =================================================
    // BOOKING STATUS
    // =================================================
    status: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "REJECTED",
        "CANCELLED",
        "COMPLETED",
      ],
      default: "PENDING",
    },

    // =================================================
    // OPTIONAL USER NOTES
    // =================================================
    notes: {
      type: String,
      trim: true,
      default: "",
    },

    // =================================================
    // OWNER / ADMIN RESPONSE
    // =================================================
    responseNote: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Booking = mongoose.model(
  "Booking",
  bookingSchema
);

module.exports = Booking;