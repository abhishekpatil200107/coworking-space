const crypto = require("node:crypto");

const createResetToken = () => crypto.randomBytes(32).toString("hex");
const hashResetToken = (token) => crypto.createHash("sha256").update(String(token)).digest("hex");

module.exports = { createResetToken, hashResetToken };