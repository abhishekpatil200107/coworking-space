const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Review = require("../models/Review");
const Workspace = require("../models/Workspace");

const listReviews = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.workspaceId)) return res.status(400).json({ message: "Invalid workspace." });
    const workspace = await Workspace.findOne({ _id: req.params.workspaceId, isActive: true, verificationStatus: "APPROVED" }).select("_id");
    if (!workspace) return res.status(404).json({ message: "Workspace not found." });
    const [reviews, summary] = await Promise.all([
      Review.find({ workspace: workspace._id }).populate("user", "name").sort({ createdAt: -1 }).limit(50).lean(),
      Review.aggregate([{ $match: { workspace: workspace._id } }, { $group: { _id: null, averageRating: { $avg: "$rating" }, count: { $sum: 1 } } }]),
    ]);
    res.json({ reviews, averageRating: summary[0]?.averageRating ? Number(summary[0].averageRating.toFixed(1)) : null, count: summary[0]?.count || 0 });
  } catch (error) {
    console.error("List reviews error:", error);
    res.status(500).json({ message: "Unable to load workspace reviews." });
  }
};

const createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment = "" } = req.body || {};
    if (!mongoose.isValidObjectId(bookingId)) return res.status(400).json({ message: "A valid booking is required." });
    const score = Number(rating);
    if (!Number.isInteger(score) || score < 1 || score > 5) return res.status(400).json({ message: "Rating must be a whole number from 1 to 5." });
    if (typeof comment !== "string" || comment.trim().length > 1000) return res.status(400).json({ message: "Review comment must be 1000 characters or fewer." });
    const booking = await Booking.findOne({ _id: bookingId, user: req.user.userId, status: { $in: ["CONFIRMED", "COMPLETED"] }, endDate: { $lte: new Date() } });
    if (!booking) return res.status(400).json({ message: "You can review a confirmed booking after its end date." });
    const review = await Review.create({ booking: booking._id, workspace: booking.workspace, user: req.user.userId, rating: score, comment: comment.trim() });
    const populated = await Review.findById(review._id).populate("user", "name");
    res.status(201).json({ message: "Thank you for sharing your experience.", review: populated });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You have already reviewed this booking." });
    console.error("Create review error:", error);
    res.status(500).json({ message: "Unable to submit your review." });
  }
};

module.exports = { listReviews, createReview };