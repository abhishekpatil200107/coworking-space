const mongoose = require("mongoose");
const User = require("../models/User");
const TeamConnection = require("../models/TeamConnection");
const createNotification = require("../utils/createNotification");
const calculateTeamMatch = require("../utils/matchTeam");

const ALLOWED_STYLES = ["QUIET", "COLLABORATIVE", "MIXED", "FLEXIBLE"];
const PROFILE_FIELDS = "teamProfile.teamName teamProfile.city teamProfile.teamSize teamProfile.workStyles teamProfile.bio";

const publicProfile = (user, score) => ({
  id: user._id,
  teamName: user.teamProfile?.teamName || "Team",
  city: user.teamProfile?.city || "",
  teamSize: user.teamProfile?.teamSize || 0,
  workStyles: user.teamProfile?.workStyles || [],
  bio: user.teamProfile?.bio || "",
  ...(score === undefined ? {} : { matchScore: score }),
});

const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(`name email ${PROFILE_FIELDS} teamProfile.isDiscoverable`);
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.json({ profile: { name: user.name, email: user.email, teamProfile: user.teamProfile } });
  } catch (error) {
    console.error("Load team profile error:", error);
    res.status(500).json({ message: "Unable to load your team profile." });
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const { teamName = "", city = "", teamSize, workStyles = [], bio = "", isDiscoverable = false } = req.body || {};
    if (typeof teamName !== "string" || teamName.trim().length > 80) return res.status(400).json({ message: "Team name must be 80 characters or fewer." });
    if (typeof city !== "string" || city.trim().length > 100) return res.status(400).json({ message: "City must be 100 characters or fewer." });
    if (typeof bio !== "string" || bio.trim().length > 500) return res.status(400).json({ message: "Team description must be 500 characters or fewer." });
    if (typeof isDiscoverable !== "boolean") return res.status(400).json({ message: "Choose whether your team should be discoverable." });
    if (!Array.isArray(workStyles) || workStyles.length > ALLOWED_STYLES.length || workStyles.some((style) => !ALLOWED_STYLES.includes(style))) return res.status(400).json({ message: "Choose valid work styles." });
    const numericSize = Number(teamSize);
    const hasValidSize = Number.isInteger(numericSize) && numericSize >= 1 && numericSize <= 500;
    if (isDiscoverable && (!teamName.trim() || !city.trim() || !hasValidSize || workStyles.length === 0)) {
      return res.status(400).json({ message: "To appear in matches, provide a team name, city, team size, and at least one work style." });
    }
    const update = { $set: {
      "teamProfile.teamName": teamName.trim(),
      "teamProfile.city": city.trim(),
      "teamProfile.workStyles": workStyles,
      "teamProfile.bio": bio.trim(),
      "teamProfile.isDiscoverable": isDiscoverable,
    } };
    if (hasValidSize) update.$set["teamProfile.teamSize"] = numericSize;
    else update.$unset = { "teamProfile.teamSize": 1 };
    const user = await User.findByIdAndUpdate(req.user.userId, update, { new: true, runValidators: true }).select(`name email ${PROFILE_FIELDS} teamProfile.isDiscoverable`);
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.json({ message: "Team profile saved.", profile: { name: user.name, email: user.email, teamProfile: user.teamProfile } });
  } catch (error) {
    console.error("Save team profile error:", error);
    res.status(500).json({ message: "Unable to save your team profile." });
  }
};

const findTeamMatches = async (req, res) => {
  try {
    const me = await User.findById(req.user.userId).select("teamProfile").lean();
    if (!me?.teamProfile?.teamSize || !me.teamProfile.workStyles?.length) return res.status(400).json({ message: "Complete your team profile before finding matches." });
    const candidates = await User.find({ _id: { $ne: req.user.userId }, role: "USER", isActive: true, "teamProfile.isDiscoverable": true })
      .select(`_id ${PROFILE_FIELDS}`).sort({ "teamProfile.city": 1, createdAt: -1 }).limit(200).lean();
    const matches = candidates.map((candidate) => ({ ...publicProfile(candidate), matchScore: calculateTeamMatch(me.teamProfile, candidate.teamProfile) }))
      .filter((candidate) => candidate.matchScore >= 30)
      .sort((a, b) => b.matchScore - a.matchScore || a.teamName.localeCompare(b.teamName)).slice(0, 50);
    res.json({ count: matches.length, matches });
  } catch (error) {
    console.error("Find team matches error:", error);
    res.status(500).json({ message: "Unable to find team matches." });
  }
};

const sendConnectionRequest = async (req, res) => {
  try {
    const { recipientId, message = "" } = req.body || {};
    if (!mongoose.isValidObjectId(recipientId) || recipientId === req.user.userId) return res.status(400).json({ message: "Choose a valid team to contact." });
    if (typeof message !== "string" || message.trim().length < 10 || message.trim().length > 1000) return res.status(400).json({ message: "Add a message between 10 and 1000 characters." });
    const recipient = await User.findOne({ _id: recipientId, role: "USER", isActive: true, "teamProfile.isDiscoverable": true }).select("name teamProfile.teamName");
    if (!recipient) return res.status(404).json({ message: "That team is no longer available for matching." });

    const existing = await TeamConnection.findOne({ requester: req.user.userId, recipient: recipient._id });
    const reverse = await TeamConnection.findOne({ requester: recipient._id, recipient: req.user.userId, status: { $in: ["PENDING", "ACCEPTED"] } });
    if (reverse?.status === "ACCEPTED" || existing?.status === "ACCEPTED") return res.status(409).json({ message: "You are already connected with this team." });
    if (reverse?.status === "PENDING") return res.status(409).json({ message: "This team has already sent you a request. Respond to it in your connections list." });
    if (existing?.status === "PENDING") return res.status(409).json({ message: "You have already sent a request to this team." });

    const request = existing
      ? await TeamConnection.findByIdAndUpdate(existing._id, { status: "PENDING", message: message.trim() }, { new: true })
      : await TeamConnection.create({ requester: req.user.userId, recipient: recipient._id, message: message.trim() });
    await createNotification({ recipient: recipient._id, type: "TEAM_CONNECTION_REQUEST", title: "New team connection request", message: "A team wants to connect with you based on work-style preferences.", link: "/dashboard/teams" });
    res.status(201).json({ message: "Connection request sent.", requestId: request._id });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A request between these teams already exists." });
    console.error("Send team connection error:", error);
    res.status(500).json({ message: "Unable to send team connection request." });
  }
};

const serializeConnection = (connection, currentId) => {
  const isIncoming = connection.recipient._id.toString() === currentId;
  const other = isIncoming ? connection.requester : connection.recipient;
  return {
    id: connection._id,
    direction: isIncoming ? "INCOMING" : "OUTGOING",
    status: connection.status,
    message: connection.message,
    createdAt: connection.createdAt,
    team: {
      ...publicProfile(other),
      ...(connection.status === "ACCEPTED" ? { contactName: other.name, email: other.email, phone: other.phone || "" } : {}),
    },
  };
};

const getMyConnections = async (req, res) => {
  try {
    const rows = await TeamConnection.find({ $or: [{ requester: req.user.userId }, { recipient: req.user.userId }] })
      .populate("requester", `name email phone ${PROFILE_FIELDS}`)
      .populate("recipient", `name email phone ${PROFILE_FIELDS}`)
      .sort({ updatedAt: -1 }).limit(100).lean();
    res.json({ connections: rows.map((row) => serializeConnection(row, req.user.userId)) });
  } catch (error) {
    console.error("List team connections error:", error);
    res.status(500).json({ message: "Unable to load team connections." });
  }
};

const respondToConnection = async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!["ACCEPTED", "DECLINED"].includes(status)) return res.status(400).json({ message: "Choose accept or decline." });
    const connection = await TeamConnection.findOne({ _id: req.params.id, recipient: req.user.userId, status: "PENDING" });
    if (!connection) return res.status(404).json({ message: "Pending incoming request not found." });
    connection.status = status;
    await connection.save();
    await createNotification({ recipient: connection.requester, type: "TEAM_CONNECTION_RESPONSE", title: status === "ACCEPTED" ? "Team connection accepted" : "Team connection declined", message: status === "ACCEPTED" ? "Your teams are connected. Contact details are now available." : "A team declined your connection request.", link: "/dashboard/teams" });
    res.json({ message: "Connection response saved." });
  } catch (error) {
    console.error("Respond to team connection error:", error);
    res.status(500).json({ message: "Unable to update team connection." });
  }
};

module.exports = { getMyProfile, updateMyProfile, findTeamMatches, sendConnectionRequest, getMyConnections, respondToConnection };