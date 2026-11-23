const express = require("express");
const { getSchedule, getOwnerSchedule, updateSchedule } = require("../controllers/availabilityController");
const { subscribeToWorkspaceAvailability } = require("../controllers/availabilityEventController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/:workspaceId/events", subscribeToWorkspaceAvailability);
router.get("/:workspaceId/manage", protect, authorizeRoles("SPACE_OWNER"), getOwnerSchedule);
router.put("/:workspaceId", protect, authorizeRoles("SPACE_OWNER"), updateSchedule);
router.get("/:workspaceId", getSchedule);

module.exports = router;