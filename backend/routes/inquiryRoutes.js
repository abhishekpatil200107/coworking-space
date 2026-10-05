const express = require("express");
const {
  createInquiry,
  getMyInquiries,
  getOwnerInquiries,
  respondToInquiry,
  closeInquiry,
} = require("../controllers/inquiryController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("USER"),
  createInquiry
);

router.get(
  "/my",
  protect,
  authorizeRoles("USER"),
  getMyInquiries
);

router.patch(
  "/:id/close",
  protect,
  authorizeRoles("USER"),
  closeInquiry
);

router.get(
  "/owner",
  protect,
  authorizeRoles("SPACE_OWNER"),
  getOwnerInquiries
);

router.patch(
  "/:id/respond",
  protect,
  authorizeRoles("SPACE_OWNER"),
  respondToInquiry
);

module.exports = router;
