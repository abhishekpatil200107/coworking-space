const mongoose = require("mongoose" );
const User = require("../models/User");
const Booking = require("../models/Booking");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const listUsers = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const filter = { role: { $in: ["USER", "SPACE_OWNER"] } };
    if (["USER", "SPACE_OWNER"].includes(req.query.role)) filter.role = req.query.role;
    if (req.query.status === "active") filter.isActive = true;
    if (req.query.status === "disabled") filter.isActive = false;
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const pattern = new RegExp(escapeRegex(req.query.search.trim().slice(0, 100)), "i");
      filter.$or = [{ name: pattern }, { email: pattern }, { phone: pattern }];
    }
    const [users, total] = await Promise.all([
      User.find(filter).select("name email phone role isActive createdAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter),
    ]);
    res.json({ users, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("Admin list users error:", error);
    res.status(500).json({ message: "Unable to load platform users." });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid user ID." });
    if (typeof req.body?.isActive !== "boolean") return res.status(400).json({ message: "isActive must be true or false." });
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: { $in: ["USER", "SPACE_OWNER"] } },
      { $set: { isActive: req.body.isActive } },
      { new: true, runValidators: true },
    ).select("name email phone role isActive createdAt");
    if (!user) return res.status(404).json({ message: "User not found or cannot be managed." });
    res.json({ message: `Account ${user.isActive ? "enabled" : "disabled"}.`, user });
  } catch (error) {
    console.error("Admin update user error:", error);
    res.status(500).json({ message: "Unable to update this account." });
  }
};

const listBookings = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const statuses = ["PENDING", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"];
    const filter = statuses.includes(req.query.status) ? { status: req.query.status } : {};
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("workspace", "name workspaceType location")
        .populate("user", "name email")
        .populate("owner", "name email")
        .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Booking.countDocuments(filter),
    ]);
    res.json({ bookings, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("Admin list bookings error:", error);
    res.status(500).json({ message: "Unable to load platform bookings." });
  }
};

module.exports = { listUsers, updateUserStatus, listBookings };