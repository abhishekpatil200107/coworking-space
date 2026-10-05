const test = require("node:test");
const assert = require("node:assert/strict");
const calculateWorkspaceMatch = require("./matchWorkspace");

const workspace = {
  capacity: 10,
  area: 600,
  workspaceType: "PRIVATE_CABIN",
  pricing: { monthly: 45000 },
  location: { city: "Pune" },
  amenities: ["High-Speed Wi-Fi", "Parking", "Power Backup"],
};

test("returns zero when there are no criteria to score", () => {
  assert.equal(calculateWorkspaceMatch(workspace, {}), 0);
});

test("returns 100 for a workspace meeting all supplied preferences", () => {
  assert.equal(calculateWorkspaceMatch(workspace, {
    city: "Pune", teamSize: 8, maxBudget: 50000, minArea: 500,
    workspaceType: "PRIVATE_CABIN", amenities: ["Parking", "Power Backup"],
  }), 100);
});

test("matches the city case-insensitively and allows a near-capacity partial score", () => {
  assert.equal(calculateWorkspaceMatch({ ...workspace, capacity: 8 }, {
    city: "pUnE", teamSize: 10,
  }), 75);
});

test("scores matching amenities proportionally and rejects a different city", () => {
  assert.equal(calculateWorkspaceMatch(workspace, {
    city: "Mumbai", amenities: ["Parking", "Cafeteria"],
  }), 21);
});

test("handles a zero-price workspace as a valid in-budget match", () => {
  assert.equal(calculateWorkspaceMatch({ ...workspace, pricing: { monthly: 0 } }, { maxBudget: 1000 }), 100);
});