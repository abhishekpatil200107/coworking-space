const express = require("express");

const {
  createWorkspace,
  getWorkspaces,
  getWorkspaceById,
  getOwnerWorkspaces,
  getSmartMatches,
} = require("../controllers/workspaceController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// =========================================
// PUBLIC ROUTES
// =========================================

// Get all approved workspaces
router.get("/", getWorkspaces);

// Smart workspace matching
router.post("/smart-match", getSmartMatches);

// Get owner's own workspaces
router.get(
  "/owner/my-spaces",
  protect,
  authorizeRoles("SPACE_OWNER"),
  getOwnerWorkspaces
);

// Get one approved workspace
// Keep this AFTER the specific routes above
router.get("/:id", getWorkspaceById);

// =========================================
// SPACE OWNER ROUTES
// =========================================

// Create a new workspace
router.post(
  "/",
  protect,
  authorizeRoles("SPACE_OWNER"),
  createWorkspace
);

module.exports = router;