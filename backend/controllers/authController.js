const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const { createResetToken, hashResetToken } = require("../utils/resetTokens");
const sendPasswordResetEmail = require("../utils/sendPasswordResetEmail");

const createSession = (user) => {
  const payload = { userId: user._id, role: user.role, passwordChangedAt: user.passwordChangedAt?.getTime() || 0 };
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured.");
  return {
    accessToken: jwt.sign(payload, secret, { expiresIn: "1h" }),
    refreshToken: jwt.sign(payload, secret, { expiresIn: "7d" }),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profileImage: user.profileImage,
      isActive: user.isActive,
    },
  };
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters" });
    if (role && !["USER", "SPACE_OWNER"].includes(role)) {
      return res.status(403).json({ message: "Choose User or Space Owner. Administrator accounts must be provisioned by an existing administrator." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: "Email is already registered" });
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      phone,
      role: role || "USER",
    });
    res.status(201).json({
      message: "Registration successful",
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, profileImage: user.profileImage, isActive: user.isActive },
    });
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({ message: "Server error during registration" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!user.isActive) return res.status(403).json({ message: "Your account has been deactivated" });
    res.json({ message: "Login successful", ...createSession(user) });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Server error during login" });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { credential, role } = req.body;
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) return res.status(503).json({ message: "Google sign-in is not configured yet." });
    if (!credential) return res.status(400).json({ message: "Google credential is missing." });

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      return res.status(401).json({ message: "Google could not verify this account." });
    }

    const email = payload.email.trim().toLowerCase();
    let user = await User.findOne({ googleId: payload.sub });
    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        const isGmail = email.endsWith("@gmail.com");
        const isVerifiedWorkspace = Boolean(payload.hd && payload.email_verified);
        if (!isGmail && !isVerifiedWorkspace) {
          return res.status(409).json({ message: "This email already has an account. Sign in with its existing method first." });
        }
        if (user.role === "ADMIN") {
          return res.status(409).json({ message: "Administrator accounts must use their provisioned sign-in method." });
        }
        user.googleId = payload.sub;
        user.isEmailVerified = true;
        if (!user.profileImage && payload.picture) user.profileImage = payload.picture;
        await user.save();
      } else {
        user = await User.create({
          name: payload.name || email.split("@")[0],
          email,
          googleId: payload.sub,
          isEmailVerified: true,
          profileImage: payload.picture || "",
          role: ["USER", "SPACE_OWNER"].includes(role) ? role : "USER",
        });
      }
    }
    if (!user.isActive) return res.status(403).json({ message: "Your account has been deactivated" });
    res.json({ message: "Google sign-in successful", ...createSession(user) });
  } catch (error) {
    console.error("Google sign-in error:", error.message);
    res.status(401).json({ message: "Google sign-in could not be verified. Please try again." });
  }
};

const requestPasswordReset = async (req, res) => {
  const genericMessage = "If an account with that email exists, a password reset link will be sent.";
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email) return res.status(400).json({ message: "Enter your email address." });
    const user = await User.findOne({ email });
    if (user?.password) {
      const cooldown = 60 * 1000;
      const lastRequest = user.passwordResetRequestedAt?.getTime() || 0;
      if (Date.now() - lastRequest >= cooldown) {
        const token = createResetToken();
        user.passwordResetTokenHash = hashResetToken(token);
        user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
        user.passwordResetRequestedAt = new Date();
        await user.save();
        const sent = await sendPasswordResetEmail({ email: user.email, name: user.name, token });
        if (!sent) {
          await User.updateOne({ _id: user._id, passwordResetTokenHash: hashResetToken(token) }, { $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1, passwordResetRequestedAt: 1 } });
          console.warn("Password reset email is not configured or delivery failed; no reset link was sent.");
        }
      }
    }
    return res.json({ message: genericMessage });
  } catch (error) {
    console.error("Password reset request error:", error.message);
    return res.status(503).json({ message: "Password reset is temporarily unavailable. Please try again later." });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ message: "Reset token and new password are required." });
    if (String(password).length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });
    const now = new Date();
    const user = await User.findOneAndUpdate({
      passwordResetTokenHash: hashResetToken(token),
      passwordResetExpiresAt: { $gt: now },
    }, {
      $set: { password: await bcrypt.hash(password, 10), passwordChangedAt: now },
      $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1, passwordResetRequestedAt: 1 },
    }, { new: true, runValidators: true });
    if (!user) return res.status(400).json({ message: "This password reset link is invalid or expired. Request a new one." });
    return res.json({ message: "Password updated. You can now sign in." });
  } catch (error) {
    console.error("Password reset error:", error.message);
    return res.status(500).json({ message: "Unable to reset password. Please request a new link." });
  }
};

module.exports = { registerUser, loginUser, googleLogin, requestPasswordReset, resetPassword };