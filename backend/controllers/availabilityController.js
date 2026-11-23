const mongoose = require("mongoose" );
const AvailabilitySchedule = require("../models/AvailabilitySchedule");
const Workspace = require("../models/Workspace");
const Booking = require("../models/Booking");
const { publishAvailabilityUpdate } = require("../utils/availabilityEvents");

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const defaultWeekly = DAYS.map((day) => ({ day, isOpen: true, openTime: "09:00", closeTime: "18:00" }));
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

const normalizeWeekly = (weekly) => weekly.map((item) => {
  const isOpen = item.isOpen !== false;
  const openTime = String(item.openTime || item.openingTime || "09:00").trim();
  const closeTime = String(item.closeTime || item.closingTime || "18:00").trim();
  return { day: item.day, isOpen, openTime, closeTime };
});

const getSchedule = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.workspaceId)) {
      return res.status(400).json({ message: "Invalid workspace." });
    }

    const workspace = await Workspace.findOne({
      _id: req.params.workspaceId,
      isActive: true,
      verificationStatus: "APPROVED",
    });
    if (!workspace) return res.status(404).json({ message: "Workspace not found." });

    let schedule = await AvailabilitySchedule.findOne({ workspace: workspace._id });
    if (!schedule) schedule = await AvailabilitySchedule.create({ workspace: workspace._id, weekly: defaultWeekly });
    const bookedRanges = await Booking.find({
      workspace: workspace._id,
      status: { $in: ["PENDING", "CONFIRMED"] },
      endDate: { $gte: new Date() },
    }).select("startDate endDate status").sort({ startDate: 1 }).limit(30).lean();
    res.status(200).json({ schedule, bookedRanges });
  } catch (error) {
    console.error("Get availability schedule error:", error);
    res.status(500).json({ message: "Server error while fetching availability." });
  }
};

const getOwnerSchedule = async (req, res) => {
  try {
    const workspace = await Workspace.findOne({ _id: req.params.workspaceId, owner: req.user.userId });
    if (!workspace) return res.status(404).json({ message: "Workspace not found or access denied." });
    let schedule = await AvailabilitySchedule.findOne({ workspace: workspace._id });
    if (!schedule) schedule = await AvailabilitySchedule.create({ workspace: workspace._id, weekly: defaultWeekly });
    res.status(200).json({ schedule, workspace });
  } catch (error) {
    console.error("Get owner availability error:", error);
    res.status(500).json({ message: "Server error while fetching availability." });
  }
};

const updateSchedule = async (req, res) => {
  try {
    const { weekly, blockedDates, timezone } = req.body;
    const workspace = await Workspace.findOne({ _id: req.params.workspaceId, owner: req.user.userId });
    if (!workspace) return res.status(404).json({ message: "Workspace not found or access denied." });
    if (!Array.isArray(weekly) || weekly.length !== 7 || weekly.some((item) => !DAYS.includes(item.day))) {
      return res.status(400).json({ message: "A schedule for all seven days is required." });
    }

    const normalizedWeekly = normalizeWeekly(weekly);

    for (const day of normalizedWeekly) {
      if (day.isOpen && (!timePattern.test(day.openTime) || !timePattern.test(day.closeTime) || day.openTime >= day.closeTime)) {
        return res.status(400).json({ message: `Invalid opening hours for ${day.day}.` });
      }
    }

    const normalizedBlockedDates = (Array.isArray(blockedDates) ? blockedDates : []).map((item) => ({ date: new Date(item.date), reason: item.reason || "" })).filter((item) => !Number.isNaN(item.date.getTime()));
    const schedule = await AvailabilitySchedule.findOneAndUpdate(
      { workspace: workspace._id },
      { weekly: normalizedWeekly, blockedDates: normalizedBlockedDates, timezone: timezone || "Asia/Kolkata" },
      { new: true, upsert: true, runValidators: true }
    );
    publishAvailabilityUpdate(workspace._id, "schedule-updated");
    res.status(200).json({ message: "Availability updated successfully.", schedule });
  } catch (error) {
    console.error("Update availability error:", error);
    res.status(500).json({ message: "Server error while updating availability." });
  }
};

module.exports = { getSchedule, getOwnerSchedule, updateSchedule };