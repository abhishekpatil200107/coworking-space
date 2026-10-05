const express = require("express");
const { listReviews, createReview } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();
router.get("/workspace/:workspaceId", listReviews);
router.post("/", protect, authorizeRoles("USER"), createReview);
module.exports = router;