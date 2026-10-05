const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (
      !authHeader ||
      !authHeader.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        message: "Not authorized. Token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const account = await User.findById(decoded.userId).select("role isActive passwordChangedAt");
    if (!account || !account.isActive) {
      return res.status(401).json({ message: "This account is inactive or unavailable." });
    }
    if ((decoded.passwordChangedAt || 0) !== (account.passwordChangedAt?.getTime() || 0)) {
      return res.status(401).json({ message: "Your password changed. Please sign in again." });
    }
    req.user = { ...decoded, userId: account._id.toString(), role: account.role };
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError" || error.name === "NotBeforeError") {
      return res.status(401).json({ message: "Not authorized. Invalid or expired token." });
    }
    console.error("Authentication lookup error:", error.message);
    return res.status(503).json({ message: "Authentication is temporarily unavailable." });
  }
};

module.exports = {
  protect,
};