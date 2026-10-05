const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { getMyProfile, updateMyProfile, findTeamMatches, sendConnectionRequest, getMyConnections, respondToConnection } = require("../controllers/teamController");

const router = express.Router();
router.use(protect, authorizeRoles("USER"));
router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);
router.get("/matches", findTeamMatches);
router.get("/connections", getMyConnections);
router.post("/connections", sendConnectionRequest);
router.patch("/connections/:id/respond", respondToConnection);
module.exports = router;