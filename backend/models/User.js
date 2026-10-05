const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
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
      required: false,
      minlength: 6,
    },

    googleId: { type: String, unique: true, sparse: true },
    isEmailVerified: { type: Boolean, default: false },
    passwordChangedAt: { type: Date },
    passwordResetTokenHash: { type: String, index: true, sparse: true },
    passwordResetExpiresAt: { type: Date },
    passwordResetRequestedAt: { type: Date },
    favoriteWorkspaces: [{ type: mongoose.Schema.Types.ObjectId, ref: "Workspace" }],

    phone: {
      type: String,
      trim: true,
    },

    role: {
      type: String,
      enum: ["USER", "SPACE_OWNER", "ADMIN"],
      default: "USER",
    },

    profileImage: {
      type: String,
      default: "",
    },

    teamProfile: {
      teamName: { type: String, trim: true, maxlength: 80, default: "" },
      city: { type: String, trim: true, maxlength: 100, default: "" },
      teamSize: { type: Number, min: 1, max: 500 },
      workStyles: [{ type: String, enum: ["QUIET", "COLLABORATIVE", "MIXED", "FLEXIBLE"] }],
      bio: { type: String, trim: true, maxlength: 500, default: "" },
      isDiscoverable: { type: Boolean, default: false },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ role: 1, isActive: 1, "teamProfile.isDiscoverable": 1, "teamProfile.city": 1 });

const User = mongoose.model("User", userSchema);

module.exports = User;