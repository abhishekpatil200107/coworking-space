const mongoose = require("mongoose");
const User = require("../models/User");
const Workspace = require("../models/Workspace");

const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId)
      .populate({
        path: "favoriteWorkspaces",
        match: { isActive: true, verificationStatus: "APPROVED" },
        select: "name description workspaceType capacity area location pricing amenities images availability",
      })
      .lean();
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ favorites: (user.favoriteWorkspaces || []).filter(Boolean) });
  } catch (error) {
    console.error("Get favorites error:", error.message);
    res.status(500).json({ message: "Unable to load favorites." });
  }
};

const addFavorite = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.workspaceId)) {
      return res.status(400).json({ message: "Invalid workspace ID." });
    }
    const workspace = await Workspace.findOne({
      _id: req.params.workspaceId,
      isActive: true,
      verificationStatus: "APPROVED",
    }).select("_id");
    if (!workspace) return res.status(404).json({ message: "Workspace not found." });
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $addToSet: { favoriteWorkspaces: workspace._id } },
      { new: true },
    ).select("favoriteWorkspaces");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ favoriteIds: user.favoriteWorkspaces.map(String) });
  } catch (error) {
    console.error("Add favorite error:", error.message);
    res.status(500).json({ message: "Unable to save favorite." });
  }
};

const removeFavorite = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.workspaceId)) {
      return res.status(400).json({ message: "Invalid workspace ID." });
    }
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $pull: { favoriteWorkspaces: req.params.workspaceId } },
      { new: true },
    ).select("favoriteWorkspaces");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ favoriteIds: user.favoriteWorkspaces.map(String) });
  } catch (error) {
    console.error("Remove favorite error:", error.message);
    res.status(500).json({ message: "Unable to remove favorite." });
  }
};

module.exports = { getFavorites, addFavorite, removeFavorite };