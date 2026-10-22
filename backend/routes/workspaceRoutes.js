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
const { createWorkspaceUploadSignature } = require("../controllers/workspaceUploadController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { optionalAuth } = require("../middleware/optionalAuthMiddleware");

const router = express.Router();

// Public browse/search routes.
router.get("/", optionalAuth, getWorkspaces);
router.post("/smart-match", optionalAuth, getSmartMatches);

// Owner-only routes.
router.post(
  "/uploads/signature",
  protect,
  authorizeRoles("SPACE_OWNER"),
  createWorkspaceUploadSignature
);
router.get(
  "/owner/my-spaces",
  protect,
  authorizeRoles("SPACE_OWNER"),
  getOwnerWorkspaces
);
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("SPACE_OWNER"),
  updateWorkspaceStatus
);
router.put(
  "/:id",
  protect,
  authorizeRoles("SPACE_OWNER"),
  updateWorkspace
);

// Public single-workspace route must stay after named upload/owner routes.
router.get("/:id", getWorkspaceById);

router.post(
  "/",
  protect,
  authorizeRoles("SPACE_OWNER"),
  createWorkspace
);

module.exports = router;
