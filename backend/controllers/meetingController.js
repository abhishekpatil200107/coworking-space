const mongoose = require("mongoose");
const MeetingRequest = require("../models/MeetingRequest");
const Workspace = require("../models/Workspace");
const createNotification = require("../utils/createNotification");

const populateMeeting = (query) => query.populate("workspace", "name location").populate("user", "name email phone").populate("owner", "name email phone");

const createMeetingRequest = async (req, res) => {
  try {
    const { workspaceId, teamSize, workStyle, preferredDate, message } = req.body;
    if (!workspaceId || !teamSize || !workStyle || !message?.trim()) return res.status(400).json({ message: "Workspace, team size, work style, and message are required." });
    if (!mongoose.isValidObjectId(workspaceId)) return res.status(400).json({ message: "Invalid workspace." });
    const workspace = await Workspace.findOne({ _id: workspaceId, isActive: true, verificationStatus: "APPROVED" });
    if (!workspace) return res.status(404).json({ message: "Workspace not found." });
    const request = await MeetingRequest.create({ workspace: workspace._id, owner: workspace.owner, user: req.user.userId, teamSize: Number(teamSize), workStyle, preferredDate: preferredDate || undefined, message: message.trim() });
    await createNotification({ recipient: workspace.owner, type: "MEETING_REQUEST", title: "New meeting request", message: `A user wants to discuss expectations for ${workspace.name}.`, link: "/owner/meetings" });
    res.status(201).json({ message: "Meeting request sent successfully.", request: await populateMeeting(MeetingRequest.findById(request._id)) });
  } catch (error) { console.error("Create meeting request error:", error); res.status(500).json({ message: "Server error while creating meeting request." }); }
};

const getUserMeetings = async (req, res) => {
  try { const requests = await populateMeeting(MeetingRequest.find({ user: req.user.userId }).sort({ createdAt: -1 })); res.status(200).json({ requests }); }
  catch (error) { console.error("Get user meetings error:", error); res.status(500).json({ message: "Server error while fetching meeting requests." }); }
};

const getOwnerMeetings = async (req, res) => {
  try { const requests = await populateMeeting(MeetingRequest.find({ owner: req.user.userId }).sort({ createdAt: -1 })); res.status(200).json({ requests }); }
  catch (error) { console.error("Get owner meetings error:", error); res.status(500).json({ message: "Server error while fetching meeting requests." }); }
};

const respondToMeeting = async (req, res) => {
  try {
    const { status, ownerResponse } = req.body;
    if (!["ACCEPTED", "DECLINED"].includes(status)) return res.status(400).json({ message: "Meeting status must be ACCEPTED or DECLINED." });
    const request = await MeetingRequest.findOne({ _id: req.params.id, owner: req.user.userId });
    if (!request) return res.status(404).json({ message: "Meeting request not found or access denied." });
    if (request.status !== "PENDING") return res.status(400).json({ message: "This meeting request has already been updated." });
    request.status = status; request.ownerResponse = ownerResponse?.trim() || (status === "ACCEPTED" ? "Your meeting request has been accepted." : "Your meeting request has been declined."); await request.save();
    await createNotification({ recipient: request.user, type: "MEETING_RESPONSE", title: `Meeting request ${status.toLowerCase()}`, message: request.ownerResponse, link: "/dashboard/meetings" });
    res.status(200).json({ message: "Meeting request updated.", request: await populateMeeting(MeetingRequest.findById(request._id)) });
  } catch (error) { console.error("Respond to meeting error:", error); res.status(500).json({ message: "Server error while updating meeting request." }); }
};

module.exports = { createMeetingRequest, getUserMeetings, getOwnerMeetings, respondToMeeting };
