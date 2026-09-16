const express = require("express");

const {
  getPendingWorkspaces,
  approveWorkspace,
  rejectWorkspace,
} = require("../controllers/adminWorkspaceController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// =========================================
// ADMIN WORKSPACE ROUTES
// =========================================

// Get all pending workspaces
router.get(
  "/pending",
  protect,
  authorizeRoles("ADMIN"),
  getPendingWorkspaces
);

// Approve a workspace
router.patch(
  "/:id/approve",
  protect,
  authorizeRoles("ADMIN"),
  approveWorkspace
);

// Reject a workspace
router.patch(
  "/:id/reject",
  protect,
  authorizeRoles("ADMIN"),
  rejectWorkspace
);

module.exports = router;