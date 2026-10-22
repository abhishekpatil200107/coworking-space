const crypto = require("crypto");
const { signCloudinaryUpload } = require("../utils/signCloudinaryUpload");

const allowedFormats = "jpg,jpeg,png,webp";

const createWorkspaceUploadSignature = (req, res) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(503).json({
      message: "Workspace photo storage is not configured. Add the Cloudinary credentials to the backend environment.",
    });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const parameters = {
    allowed_formats: allowedFormats,
    folder: `smartspace/workspaces/${req.user.userId}`,
    overwrite: "false",
    public_id: crypto.randomUUID(),
    timestamp,
  };

  try {
    const signature = signCloudinaryUpload(parameters, apiSecret);
    return res.json({
      cloudName,
      uploadUrl: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      fields: {
        ...parameters,
        api_key: apiKey,
        signature,
      },
    });
  } catch (error) {
    console.error("Cloudinary signature error:", error.message);
    return res.status(500).json({ message: "Unable to prepare workspace photo upload." });
  }
};

module.exports = { createWorkspaceUploadSignature };
