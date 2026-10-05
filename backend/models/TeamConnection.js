const mongoose = require("mongoose");

const teamConnectionSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  status: { type: String, enum: ["PENDING", "ACCEPTED", "DECLINED"], default: "PENDING", index: true },
  message: { type: String, trim: true, maxlength: 1000, required: true },
}, { timestamps: true });

teamConnectionSchema.index({ requester: 1, recipient: 1 }, { unique: true });
module.exports = mongoose.model("TeamConnection", teamConnectionSchema);