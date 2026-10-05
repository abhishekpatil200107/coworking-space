const mongoose = require("mongoose");

const smartMatchEventSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  resultCount: { type: Number, min: 0, required: true },
  averageScore: { type: Number, min: 0, max: 100, required: true },
}, { timestamps: true });

smartMatchEventSchema.index({ createdAt: -1 });
module.exports = mongoose.model("SmartMatchEvent", smartMatchEventSchema);