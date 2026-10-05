const express = require("express" );
const {
  registerUser,
  loginUser,
  googleLogin,
  requestPasswordReset,
  resetPassword,
} = require("../controllers/authController");

const router = express.Router();
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", googleLogin);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

module.exports = router;