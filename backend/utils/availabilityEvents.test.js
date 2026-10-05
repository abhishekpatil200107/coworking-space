const test = require("node:test");
const assert = require("node:assert/strict");
const { addAvailabilityClient, publishAvailabilityUpdate } = require("./availabilityEvents");

test("publishes a non-identifying event only to clients subscribed to that workspace", () => {
  const writes = [];
  const removeA = addAvailabilityClient("workspace-a", { write: (chunk) => writes.push(["a", chunk]) });
  const removeB = addAvailabilityClient("workspace-b", { write: (chunk) => writes.push(["b", chunk]) });
  assert.equal(publishAvailabilityUpdate("workspace-a", "booking-requested"), 1);
  assert.equal(writes.length, 1);
  assert.equal(writes[0][0], "a");
  assert.match(writes[0][1], /event: availability:update/);
  assert.match(writes[0][1], /"workspaceId":"workspace-a"/);
  assert.doesNotMatch(writes[0][1], /email|phone|userId|bookingId/i);
  removeA(); removeB();
});

test("returns zero when no clients are subscribed", () => {
  assert.equal(publishAvailabilityUpdate("no-clients"), 0);
});