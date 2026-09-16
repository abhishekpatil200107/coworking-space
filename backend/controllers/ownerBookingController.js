const Booking = require("../models/Booking");
const Workspace = require("../models/Workspace");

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

module.exports = {
  getOwnerBookings,
  approveBooking,
  rejectBooking,
};