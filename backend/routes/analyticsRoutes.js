const express = require("express");
const { getOwnerAnalytics, getAdminAnalytics } = require("../controllers/analyticsController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();
router.get("/owner", protect, authorizeRoles("SPACE_OWNER"), getOwnerAnalytics);
router.get("/admin", protect, authorizeRoles("ADMIN"), getAdminAnalytics);
module.exports = router;
