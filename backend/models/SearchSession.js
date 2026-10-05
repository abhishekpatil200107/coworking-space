const mongoose = require("mongoose");

const searchSessionSchema = new mongoose.Schema({
  visitorIdHash: { type: String, required: true, unique: true, index: true },
  firstSearchAt: { type: Date, required: true },
  lastSearchAt: { type: Date, required: true, index: true },
  searchCount: { type: Number, min: 1, default: 0 },
  smartMatchCount: { type: Number, min: 0, default: 0 },
  totalMatchScore: { type: Number, min: 0, default: 0 },
  bookingCount: { type: Number, min: 0, default: 0 },
  convertedAt: { type: Date },
  expiresAt: { type: Date, required: true },
}, { timestamps: true });

searchSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.model("SearchSession", searchSessionSchema);