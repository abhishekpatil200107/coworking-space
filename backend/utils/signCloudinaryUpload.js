const crypto = require("crypto");

function signCloudinaryUpload(parameters, apiSecret) {
  if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) {
    throw new TypeError("Upload parameters must be an object.");
  }
  if (typeof apiSecret !== "string" || !apiSecret) {
    throw new Error("Cloudinary API secret is not configured.");
  }

  const parameterString = Object.keys(parameters)
    .filter((key) => parameters[key] !== undefined && parameters[key] !== null && parameters[key] !== "")
    .sort()
    .map((key) => `${key}=${parameters[key]}`)
    .join("&");

  return crypto.createHash("sha1").update(`${parameterString}${apiSecret}`, "utf8").digest("hex");
}

module.exports = { signCloudinaryUpload };
