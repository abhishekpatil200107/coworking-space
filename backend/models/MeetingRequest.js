const mongoose = require("mongoose");

const meetingRequestSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    teamSize: { type: Number, min: 1, required: true },
    workStyle: {
      type: String,
      enum: ["QUIET", "COLLABORATIVE", "MIXED", "FLEXIBLE"],
      required: true,
    },
    preferredDate: { type: Date },
    message: { type: String, trim: true, maxlength: 1000, required: true },
    ownerResponse: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: ["PENDING", "ACCEPTED", "DECLINED", "CLOSED"], default: "PENDING" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MeetingRequest", meetingRequestSchema);
