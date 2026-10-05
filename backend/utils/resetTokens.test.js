const test = require("node:test");
const assert = require("node:assert/strict");
const { createResetToken, hashResetToken } = require("./resetTokens");

test("reset tokens are high entropy 256-bit hex strings", () => {
  const first = createResetToken();
  const second = createResetToken();
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.notEqual(first, second);
});

test("reset token hashes are deterministic and do not reveal the token", () => {
  const token = createResetToken();
  const hash = hashResetToken(token);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(hash, hashResetToken(token));
  assert.notEqual(hash, token);
  assert.notEqual(hash, hashResetToken(`${token}x`));
});