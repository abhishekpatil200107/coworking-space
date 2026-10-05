const crypto = require("node:crypto");
const SearchSession = require("../models/SearchSession");

const VISITOR_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const RETENTION_DAYS = 30;

const getVisitorHash = (request) => {
  const visitorId = request.get?.("x-visitor-id") || request.headers?.["x-visitor-id"];
  if (typeof visitorId !== "string" || !VISITOR_ID_PATTERN.test(visitorId)) return null;
  return crypto.createHash("sha256").update(visitorId.toLowerCase()).digest("hex");
};

const expiresAt = () => new Date(Date.now() + RETENTION_DAYS * 24 * 60 * 60 * 1000);

const recordSearch = async (request, { matchScore } = {}) => {
  const visitorIdHash = getVisitorHash(request);
  if (!visitorIdHash) return;
  const now = new Date();
  const update = {
    $set: { lastSearchAt: now, expiresAt: expiresAt() },
    $setOnInsert: { firstSearchAt: now },
    $inc: { searchCount: 1 },
  };
  if (Number.isFinite(matchScore)) {
    update.$inc.smartMatchCount = 1;
    update.$inc.totalMatchScore = matchScore;
  }
  try {
    await SearchSession.updateOne({ visitorIdHash }, update, { upsert: true, runValidators: true });
  } catch (error) {
    // Analytics failure must never break public search or smart matching.
    console.error("Search analytics write failed:", error.message);
  }
};

const markConverted = async (request) => {
  const visitorIdHash = getVisitorHash(request);
  if (!visitorIdHash) return;
  try {
    await SearchSession.updateOne(
      { visitorIdHash },
      {
        $min: { convertedAt: new Date() },
        $inc: { bookingCount: 1 },
        $set: { expiresAt: expiresAt() },
        $setOnInsert: { firstSearchAt: new Date(), lastSearchAt: new Date() },
      }
    );
  } catch (error) {
    console.error("Search conversion write failed:", error.message);
  }
};

module.exports = { getVisitorHash, recordSearch, markConverted, RETENTION_DAYS };