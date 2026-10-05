const mongoose = require("mongoose");
const User = require("../models/User");
const Workspace = require("../models/Workspace");
const Booking = require("../models/Booking");
const Inquiry = require("../models/Inquiry");
const MeetingRequest = require("../models/MeetingRequest");
const Review = require("../models/Review");
const SmartMatchEvent = require("../models/SmartMatchEvent");
const SearchSession = require("../models/SearchSession");

const getOwnerAnalytics = async (req, res) => {
  try {
    const owner = new mongoose.Types.ObjectId(req.user.userId);
    const [spaces, bookings, pendingBookings, inquiries, meetings, monthlyBookingValue, confirmedBookings] = await Promise.all([
      Workspace.countDocuments({ owner }),
      Booking.countDocuments({ owner }),
      Booking.countDocuments({ owner, status: "PENDING" }),
      Inquiry.countDocuments({ owner, status: "PENDING" }),
      MeetingRequest.countDocuments({ owner, status: "PENDING" }),
      Booking.aggregate([
        { $match: { owner, status: "CONFIRMED", bookingType: "MONTHLY", startDate: { $lte: new Date() }, endDate: { $gte: new Date() } } },
        { $lookup: { from: "workspaces", localField: "workspace", foreignField: "_id", as: "workspace" } },
        { $unwind: "$workspace" },
        { $group: { _id: null, total: { $sum: { $ifNull: ["$workspace.pricing.monthly", 0] } } } },
      ]),
      Booking.countDocuments({ owner, status: "CONFIRMED" }),
    ]);
    res.status(200).json({ spaces, bookings, pendingBookings, pendingInquiries: inquiries, pendingMeetings: meetings, confirmedBookings, confirmedMonthlyBookingValue: monthlyBookingValue[0]?.total || 0 });
  } catch (error) {
    console.error("Owner analytics error:", error);
    res.status(500).json({ message: "Server error while fetching owner analytics." });
  }
};

const getAdminAnalytics = async (_req, res) => {
  try {
    const [users, owners, workspaces, approvedWorkspaces, bookings, confirmedBookings, completedBookings, pendingWorkspaces, inquiries, meetings, pendingBookings, recentUsers, recentBookings, legacyMatchStats, searchStats, ratingStats] = await Promise.all([
      User.countDocuments({ role: "USER" }),
      User.countDocuments({ role: "SPACE_OWNER" }),
      Workspace.countDocuments(),
      Workspace.countDocuments({ verificationStatus: "APPROVED" }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "CONFIRMED" }),
      Booking.countDocuments({ status: "COMPLETED" }),
      Workspace.countDocuments({ verificationStatus: "PENDING" }),
      Inquiry.countDocuments(),
      MeetingRequest.countDocuments(),
      Booking.countDocuments({ status: "PENDING" }),
      User.find({ role: { $in: ["USER", "SPACE_OWNER"] } }).select("name email role createdAt isActive").sort({ createdAt: -1 }).limit(5).lean(),
      Booking.find().populate("workspace", "name").populate("user", "name").sort({ createdAt: -1 }).limit(5).lean(),
      SmartMatchEvent.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: null, averageScore: { $avg: "$averageScore" }, count: { $sum: 1 } } },
      ]),
      SearchSession.aggregate([
        { $match: { searchCount: { $gt: 0 } } },
        { $group: {
          _id: null,
          sessions: { $sum: 1 },
          converted: { $sum: { $cond: [{ $ne: [{ $ifNull: ["$convertedAt", null] }, null] }, 1, 0] } },
          smartMatchSessions: { $sum: "$smartMatchCount" },
          totalMatchScore: { $sum: "$totalMatchScore" },
        } },
      ]),
      Review.aggregate([{ $group: { _id: null, averageRating: { $avg: "$rating" }, count: { $sum: 1 } } }]),
    ]);

    const anonymousStats = searchStats[0] || {};
    const searchers = anonymousStats.sessions || 0;
    const converted = anonymousStats.converted || 0;
    const smartMatchSessions = (anonymousStats.smartMatchSessions || 0) + (legacyMatchStats[0]?.count || 0);
    const totalScore = (anonymousStats.totalMatchScore || 0) + ((legacyMatchStats[0]?.averageScore || 0) * (legacyMatchStats[0]?.count || 0));
    const averageRating = ratingStats[0]?.averageRating;

    res.status(200).json({
      users, owners, workspaces, approvedWorkspaces, bookings, confirmedBookings, completedBookings,
      pendingWorkspaces, inquiries, meetings, pendingBookings,
      bookingCompletionRate: bookings ? Math.round((completedBookings / bookings) * 100) : 0,
      searchToBookingConversionRate: searchers ? Math.round((converted / searchers) * 100) : 0,
      searcherCount: searchers,
      convertedSearcherCount: converted,
      averageMatchAccuracy: smartMatchSessions ? Math.round(totalScore / smartMatchSessions) : 0,
      smartMatchSessions,
      averageSatisfaction: averageRating == null ? null : Number(averageRating.toFixed(1)),
      reviewCount: ratingStats[0]?.count || 0,
      recentUsers,
      recentBookings,
      searchAnalyticsRetentionDays: 30,
    });
  } catch (error) {
    console.error("Admin analytics error:", error);
    res.status(500).json({ message: "Server error while fetching admin analytics." });
  }
};

module.exports = { getOwnerAnalytics, getAdminAnalytics };