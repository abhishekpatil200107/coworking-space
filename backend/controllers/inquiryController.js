const mongoose = require("mongoose");
const Inquiry = require("../models/Inquiry");
const Workspace = require("../models/Workspace");
const createNotification = require("../utils/createNotification");

const inquiryPopulate = (query) =>
  query
    .populate("workspace", "name workspaceType location images")
    .populate("user", "name email phone")
    .populate("owner", "name email phone");

const createInquiry = async (req, res) => {
  try {
    const { workspaceId, message } = req.body;

    if (!workspaceId || !message?.trim()) {
      return res.status(400).json({
        message: "Workspace and inquiry message are required.",
      });
    }

    if (!mongoose.isValidObjectId(workspaceId)) {
      return res.status(400).json({ message: "Invalid workspace." });
    }

    if (message.trim().length > 1000) {
      return res.status(400).json({
        message: "Inquiry message cannot exceed 1000 characters.",
      });
    }

    const workspace = await Workspace.findOne({
      _id: workspaceId,
      isActive: true,
      verificationStatus: "APPROVED",
    });

    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found." });
    }

    const inquiry = await Inquiry.create({
      workspace: workspace._id,
      user: req.user.userId,
      owner: workspace.owner,
      message: message.trim(),
    });

    await createNotification({
      recipient: workspace.owner,
      type: "INQUIRY_RECEIVED",
      title: "New workspace inquiry",
      message: `A user sent a question about ${workspace.name}.`,
      link: "/owner/inquiries",
    });

    res.status(201).json({
      message: "Inquiry sent successfully.",
      inquiry: await inquiryPopulate(Inquiry.findById(inquiry._id)),
    });
  } catch (error) {
    console.error("Create inquiry error:", error);
    res.status(500).json({ message: "Server error while creating inquiry." });
  }
};

const getMyInquiries = async (req, res) => {
  try {
    const inquiries = await inquiryPopulate(
      Inquiry.find({ user: req.user.userId }).sort({ createdAt: -1 })
    );
    res.status(200).json({ count: inquiries.length, inquiries });
  } catch (error) {
    console.error("Get user inquiries error:", error);
    res.status(500).json({ message: "Server error while fetching inquiries." });
  }
};

const getOwnerInquiries = async (req, res) => {
  try {
    const inquiries = await inquiryPopulate(
      Inquiry.find({ owner: req.user.userId }).sort({ createdAt: -1 })
    );
    res.status(200).json({ count: inquiries.length, inquiries });
  } catch (error) {
    console.error("Get owner inquiries error:", error);
    res.status(500).json({ message: "Server error while fetching inquiries." });
  }
};

const respondToInquiry = async (req, res) => {
  try {
    const response = req.body?.ownerResponse?.trim();

    if (!response) {
      return res.status(400).json({ message: "A response message is required." });
    }

    if (response.length > 1000) {
      return res.status(400).json({ message: "Response cannot exceed 1000 characters." });
    }

    const inquiry = await Inquiry.findOne({
      _id: req.params.id,
      owner: req.user.userId,
    });

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found or access denied." });
    }

    if (inquiry.status === "CLOSED") {
      return res.status(400).json({ message: "Closed inquiries cannot be updated." });
    }

    inquiry.ownerResponse = response;
    inquiry.status = "RESPONDED";
    await inquiry.save();

    await createNotification({
      recipient: inquiry.user,
      type: "INQUIRY_RESPONDED",
      title: "Inquiry response received",
      message: "A workspace owner responded to your inquiry.",
      link: "/dashboard/inquiries",
    });

    res.status(200).json({
      message: "Inquiry response sent successfully.",
      inquiry: await inquiryPopulate(Inquiry.findById(inquiry._id)),
    });
  } catch (error) {
    console.error("Respond to inquiry error:", error);
    res.status(500).json({ message: "Server error while responding to inquiry." });
  }
};

const closeInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found or access denied." });
    }

    inquiry.status = "CLOSED";
    await inquiry.save();

    res.status(200).json({
      message: "Inquiry closed successfully.",
      inquiry: await inquiryPopulate(Inquiry.findById(inquiry._id)),
    });
  } catch (error) {
    console.error("Close inquiry error:", error);
    res.status(500).json({ message: "Server error while closing inquiry." });
  }
};

module.exports = {
  createInquiry,
  getMyInquiries,
  getOwnerInquiries,
  respondToInquiry,
  closeInquiry,
};
