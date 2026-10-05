const express = require("express");
const { getSchedule, getOwnerSchedule, updateSchedule } = require("../controllers/availabilityController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/:workspaceId/manage", protect, authorizeRoles("SPACE_OWNER"), getOwnerSchedule);
router.put("/:workspaceId", protect, authorizeRoles("SPACE_OWNER"), updateSchedule);
router.get("/:workspaceId", getSchedule);

module.exports = router;