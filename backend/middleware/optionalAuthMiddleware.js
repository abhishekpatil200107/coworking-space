const jwt = require("jsonwebtoken");

const optionalAuth = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
    } catch {
      // Public matching remains available if an optional token has expired.
    }
  }
  next();
};

module.exports = { optionalAuth };