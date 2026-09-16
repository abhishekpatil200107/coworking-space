const mongoose = require("mongoose");

const workspaceSchema = new mongoose.Schema(
  {
    // =========================================
    // BASIC INFORMATION
    // =========================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    // =========================================
    // OWNER
    // =========================================

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // =========================================
    // WORKSPACE TYPE
    // =========================================

    workspaceType: {
      type: String,
      enum: [
        "HOT_DESK",
        "DEDICATED_DESK",
        "PRIVATE_CABIN",
        "MEETING_ROOM",
        "VIRTUAL_OFFICE",
      ],
      required: true,
    },

    // =========================================
    // CAPACITY & AREA
    // =========================================

    capacity: {
      type: Number,
      required: true,
      min: 1,
    },

    area: {
      type: Number,
      required: true,
      min: 1,
    },

    // =========================================
    // LOCATION
    // =========================================

    location: {
      address: {
        type: String,
        required: true,
        trim: true,
      },

      city: {
        type: String,
        required: true,
        trim: true,
      },

      state: {
        type: String,
        required: true,
        trim: true,
      },

      pincode: {
        type: String,
        trim: true,
      },

      latitude: {
        type: Number,
      },

      longitude: {
        type: Number,
      },
    },

    // =========================================
    // PRICING
    // =========================================

    pricing: {
      daily: {
        type: Number,
        min: 0,
        default: 0,
      },

      weekly: {
        type: Number,
        min: 0,
        default: 0,
      },

      monthly: {
        type: Number,
        min: 0,
        default: 0,
      },
    },

    // =========================================
    // AMENITIES
    // =========================================

    amenities: [
      {
        type: String,
        trim: true,
      },
    ],

    // =========================================
    // IMAGES
    // =========================================

    images: [
      {
        type: String,
      },
    ],

    // =========================================
    // AVAILABILITY
    // =========================================

    availability: {
      type: String,
      enum: [
        "AVAILABLE",
        "LIMITED",
        "FULL",
      ],
      default: "AVAILABLE",
    },

    // =========================================
    // VERIFICATION
    // =========================================

    verificationStatus: {
      type: String,
      enum: [
        "PENDING",
        "APPROVED",
        "REJECTED",
      ],
      default: "PENDING",
    },

    // =========================================
    // ACTIVE STATUS
    // =========================================

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Workspace = mongoose.model(
  "Workspace",
  workspaceSchema
);

module.exports = Workspace;