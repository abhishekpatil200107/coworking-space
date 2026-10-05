const express = require("express");

const {
  createWorkspace,
  getWorkspaces,
  getWorkspaceById,
  getOwnerWorkspaces,
  updateWorkspace,
  updateWorkspaceStatus,
  getSmartMatches,
} = require("../controllers/workspaceController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { optionalAuth } = require("../middleware/optionalAuthMiddleware");

const router = express.Router();

// =====================================================
// PUBLIC ROUTES
// =====================================================

router.get("/", optionalAuth, getWorkspaces);

router.post("/smart-match", optionalAuth, getSmartMatches);

// =====================================================
// SPACE OWNER ROUTES
// =====================================================

// Get owner's workspaces
router.get(
  "/owner/my-spaces",
  protect,
  authorizeRoles("SPACE_OWNER"),
  getOwnerWorkspaces
);

// Activate / Deactivate workspace
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("SPACE_OWNER"),
  updateWorkspaceStatus
);

// Update workspace
router.put(
  "/:id",
  protect,
  authorizeRoles("SPACE_OWNER"),
  updateWorkspace
);

// =====================================================
// PUBLIC SINGLE WORKSPACE
// =====================================================

router.get("/:id", getWorkspaceById);

// =====================================================
// CREATE WORKSPACE
// =====================================================

router.post(
  "/",
  protect,
  authorizeRoles("SPACE_OWNER"),
  createWorkspace
);

module.exports = router;