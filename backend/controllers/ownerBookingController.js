const Booking = require("../models/Booking");
const Workspace = require("../models/Workspace");
const createNotification = require("../utils/createNotification");
const { publishAvailabilityUpdate } = require("../utils/availabilityEvents");

// ============================================================
// GET OWNER BOOKING REQUESTS
// ============================================================

const getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      owner: req.user.userId,
    })
      .populate(
        "workspace",
        "name workspaceType location pricing images capacity area"
      )
      .populate(
        "user",
        "name email phone"
      )
      .sort({
        createdAt: -1,
      });

    res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error(
      "Get owner bookings error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while fetching booking requests.",
    });
  }
};

// ============================================================
// APPROVE BOOKING
// ============================================================

const approveBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      owner: req.user.userId,
    });

    if (!booking) {
      return res.status(404).json({
        message:
          "Booking not found or you do not have permission to manage it.",
      });
    }

    if (booking.status !== "PENDING") {
      return res.status(400).json({
        message:
          `This booking cannot be approved because its current status is ${booking.status}.`,
      });
    }

    // Check for another confirmed booking
    const conflictingBooking = await Booking.findOne({
      _id: { $ne: booking._id },
      workspace: booking.workspace,
      status: "CONFIRMED",
      startDate: {
        $lt: booking.endDate,
      },
      endDate: {
        $gt: booking.startDate,
      },
    });

    if (conflictingBooking) {
      return res.status(409).json({
        message:
          "This workspace already has a confirmed booking for the selected dates.",
      });
    }

    booking.status = "CONFIRMED";
    booking.responseNote =
      "Your booking request has been approved.";

    await booking.save();
    publishAvailabilityUpdate(booking.workspace, "booking-confirmed");

    await createNotification({
      recipient: booking.user,
      type: "BOOKING_APPROVED",
      title: "Booking approved",
      message: "Your workspace booking request has been approved.",
      link: "/dashboard/bookings",
    });

    const updatedBooking =
      await Booking.findById(booking._id)
        .populate(
          "workspace",
          "name workspaceType location pricing images"
        )
        .populate(
          "user",
          "name email phone"
        )
        .populate(
          "owner",
          "name email phone"
        );

    res.status(200).json({
      message:
        "Booking approved successfully.",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error(
      "Approve booking error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while approving booking.",
    });
  }
};

// ============================================================
// REJECT BOOKING
// ============================================================

const rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      owner: req.user.userId,
    });

    if (!booking) {
      return res.status(404).json({
        message:
          "Booking not found or you do not have permission to manage it.",
      });
    }

    if (booking.status !== "PENDING") {
      return res.status(400).json({
        message:
          `This booking cannot be rejected because its current status is ${booking.status}.`,
      });
    }

    const responseNote =
      req.body?.responseNote?.trim() ||
      "Your booking request has been rejected.";

    booking.status = "REJECTED";
    booking.responseNote = responseNote;

    await booking.save();
    publishAvailabilityUpdate(booking.workspace, "booking-rejected");

    await createNotification({
      recipient: booking.user,
      type: "BOOKING_REJECTED",
      title: "Booking rejected",
      message: "Your workspace booking request has been rejected.",
      link: "/dashboard/bookings",
    });

    const updatedBooking =
      await Booking.findById(booking._id)
        .populate(
          "workspace",
          "name workspaceType location pricing images"
        )
        .populate(
          "user",
          "name email phone"
        )
        .populate(
          "owner",
          "name email phone"
        );

    res.status(200).json({
      message:
        "Booking rejected successfully.",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error(
      "Reject booking error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while rejecting booking.",
    });
  }
};

const completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, owner: req.user.userId });
    if (!booking) return res.status(404).json({ message: "Booking not found or you do not have permission to manage it." });
    if (booking.status !== "CONFIRMED") return res.status(400).json({ message: "Only confirmed bookings can be completed." });
    if (booking.endDate > new Date()) return res.status(400).json({ message: "A booking can only be completed after its end date." });
    booking.status = "COMPLETED";
    booking.responseNote = "Your completed stay was confirmed by the workspace owner.";
    await booking.save();
    publishAvailabilityUpdate(booking.workspace, "booking-completed");
    await createNotification({
      recipient: booking.user,
      type: "BOOKING_COMPLETED",
      title: "Booking completed",
      message: "Your workspace booking has been marked complete. You can now leave a verified review.",
      link: "/dashboard/bookings",
    });
    const updatedBooking = await Booking.findById(booking._id)
      .populate("workspace", "name workspaceType location pricing images")
      .populate("user", "name email phone")
      .populate("owner", "name email phone");
    res.json({ message: "Booking marked as completed.", booking: updatedBooking });
  } catch (error) {
    console.error("Complete booking error:", error);
    res.status(500).json({ message: "Unable to complete this booking." });
  }
};

module.exports = {
  getOwnerBookings,
  approveBooking,
  rejectBooking,
  completeBooking,
};