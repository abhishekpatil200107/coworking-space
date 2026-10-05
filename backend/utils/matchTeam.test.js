const test = require("node:test");
const assert = require("node:assert/strict");
const calculateTeamMatch = require("./matchTeam");

test("scores identical team profiles as a full match", () => {
  const profile = { city: "Pune", teamSize: 6, workStyles: ["QUIET", "MIXED"] };
  assert.equal(calculateTeamMatch(profile, profile), 100);
});

test("compares city case-insensitively and styles by overlap", () => {
  const a = { city: "Pune", teamSize: 5, workStyles: ["QUIET", "COLLABORATIVE"] };
  const b = { city: "pUnE", teamSize: 5, workStyles: ["QUIET"] };
  assert.equal(calculateTeamMatch(a, b), 89);
});

test("returns a low score for different cities and team sizes", () => {
  const a = { city: "Pune", teamSize: 2, workStyles: ["QUIET"] };
  const b = { city: "Mumbai", teamSize: 10, workStyles: ["QUIET"] };
  assert.equal(calculateTeamMatch(a, b), 40);
});

test("returns zero when neither profile has usable criteria", () => {
  assert.equal(calculateTeamMatch({}, {}), 0);
});