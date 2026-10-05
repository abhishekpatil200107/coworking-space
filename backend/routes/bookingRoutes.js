const express = require("express");

const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelMyBooking,
} = require("../controllers/bookingController");

const {
  getOwnerBookings,
  approveBooking,
  rejectBooking,
  completeBooking,
} = require("../controllers/ownerBookingController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// ============================================================
// USER ROUTES
// ============================================================

router.post(
  "/",
  protect,
  authorizeRoles("USER"),
  createBooking
);

router.get(
  "/my-bookings",
  protect,
  authorizeRoles("USER"),
  getMyBookings
);

router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("USER"),
  cancelMyBooking
);

// ============================================================
// OWNER ROUTES
// ============================================================

router.get(
  "/owner",
  protect,
  authorizeRoles("SPACE_OWNER"),
  getOwnerBookings
);

router.patch(
  "/:id/approve",
  protect,
  authorizeRoles("SPACE_OWNER"),
  approveBooking
);

router.patch(
  "/:id/reject",
  protect,
  authorizeRoles("SPACE_OWNER"),
  rejectBooking
);

router.patch(
  "/:id/complete",
  protect,
  authorizeRoles("SPACE_OWNER"),
  completeBooking
);

// ============================================================
// USER SINGLE BOOKING
// ============================================================

router.get(
  "/:id",
  protect,
  authorizeRoles("USER"),
  getBookingById
);

module.exports = router;