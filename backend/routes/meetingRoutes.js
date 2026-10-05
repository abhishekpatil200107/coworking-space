const express = require("express");
const { createMeetingRequest, getUserMeetings, getOwnerMeetings, respondToMeeting } = require("../controllers/meetingController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();
router.post("/", protect, authorizeRoles("USER"), createMeetingRequest);
router.get("/my", protect, authorizeRoles("USER"), getUserMeetings);
router.get("/owner", protect, authorizeRoles("SPACE_OWNER"), getOwnerMeetings);
router.patch("/:id/respond", protect, authorizeRoles("SPACE_OWNER"), respondToMeeting);
module.exports = router;
