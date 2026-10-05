const test = require("node:test");
const assert = require("node:assert/strict");
const { getVisitorHash, RETENTION_DAYS } = require("./searchAnalytics");

const visitorId = "e6c7f319-1a51-4f14-b3ae-58f521a26c6b";

test("hashes a well-formed browser visitor ID and never returns the raw value", () => {
  const digest = getVisitorHash({ headers: { "x-visitor-id": visitorId } });
  assert.match(digest, /^[0-9a-f]{64}$/);
  assert.notEqual(digest, visitorId);
  assert.equal(digest, getVisitorHash({ headers: { "x-visitor-id": visitorId.toUpperCase() } }));
});

test("ignores malformed or missing visitor IDs", () => {
  assert.equal(getVisitorHash({ headers: { "x-visitor-id": "not-a-uuid" } }), null);
  assert.equal(getVisitorHash({ headers: {} }), null);
});

test("limits analytics records to the documented retention window", () => {
  assert.equal(RETENTION_DAYS, 30);
});