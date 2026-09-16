const Booking = require("../models/Booking");
const Workspace = require("../models/Workspace");

// =====================================================
// CREATE BOOKING
// =====================================================
const createBooking = async (req, res) => {
  try {
    const {
      workspaceId,
      startDate,
      endDate,
      bookingType,
      notes,
    } = req.body;

    // -----------------------------------------------
    // VALIDATION
    // -----------------------------------------------
    if (
      !workspaceId ||
      !startDate ||
      !endDate ||
      !bookingType
    ) {
      return res.status(400).json({
        message:
          "Workspace, start date, end date and booking type are required.",
      });
    }

    // -----------------------------------------------
    // CHECK WORKSPACE
    // -----------------------------------------------
    const workspace = await Workspace.findOne({
      _id: workspaceId,
      isActive: true,
      verificationStatus: "APPROVED",
    });

    if (!workspace) {
      return res.status(404).json({
        message:
          "Workspace not found or not available.",
      });
    }

    // -----------------------------------------------
    // VALIDATE DATES
    // -----------------------------------------------
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid booking dates.",
      });
    }

    if (start >= end) {
      return res.status(400).json({
        message:
          "End date must be after start date.",
      });
    }

    // -----------------------------------------------
    // PREVENT PAST BOOKINGS
    // -----------------------------------------------
    const now = new Date();

    if (start < now) {
      return res.status(400).json({
        message:
          "Booking start date cannot be in the past.",
      });
    }

    // -----------------------------------------------
    // CHECK OVERLAPPING BOOKINGS
    // -----------------------------------------------
    const existingBooking =
      await Booking.findOne({
        workspace: workspaceId,

        status: {
          $in: [
            "PENDING",
            "CONFIRMED",
          ],
        },

        startDate: {
          $lt: end,
        },

        endDate: {
          $gt: start,
        },
      });

    if (existingBooking) {
      return res.status(409).json({
        message:
          "This workspace is already booked for the selected dates.",
      });
    }

    // -----------------------------------------------
    // CREATE BOOKING
    // -----------------------------------------------
    const booking = await Booking.create({
      workspace: workspaceId,
      user: req.user.userId,
      owner: workspace.owner,
      startDate: start,
      endDate: end,
      bookingType,
      notes: notes || "",
      status: "PENDING",
    });

    // -----------------------------------------------
    // RETURN BOOKING
    // -----------------------------------------------
    const populatedBooking =
      await Booking.findById(
        booking._id
      )
        .populate(
          "workspace",
          "name workspaceType location pricing"
        )
        .populate(
          "user",
          "name email phone"
        )
        .populate(
          "owner",
          "name email phone"
        );

    res.status(201).json({
      message:
        "Booking request created successfully.",
      booking: populatedBooking,
    });
  } catch (error) {
    console.error(
      "Create booking error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while creating booking.",
    });
  }
};

// =====================================================
// GET MY BOOKINGS
// =====================================================
const getMyBookings = async (req, res) => {
  try {
    const bookings =
      await Booking.find({
        user: req.user.userId,
      })
        .populate(
          "workspace",
          "name workspaceType location pricing images"
        )
        .populate(
          "owner",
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
      "Get my bookings error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while fetching your bookings.",
    });
  }
};

// =====================================================
// GET SINGLE BOOKING
// =====================================================
const getBookingById = async (req, res) => {
  try {
    const booking =
      await Booking.findOne({
        _id: req.params.id,
        user: req.user.userId,
      })
        .populate(
          "workspace",
          "name workspaceType location pricing images"
        )
        .populate(
          "owner",
          "name email phone"
        );

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found.",
      });
    }

    res.status(200).json({
      booking,
    });
  } catch (error) {
    console.error(
      "Get booking error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while fetching booking.",
    });
  }
};

// =====================================================
// CANCEL MY BOOKING
// =====================================================
const cancelMyBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    // -----------------------------------------------
    // CHECK BOOKING
    // -----------------------------------------------
    if (!booking) {
      return res.status(404).json({
        message: "Booking not found.",
      });
    }

    // -----------------------------------------------
    // CHECK BOOKING STATUS
    // -----------------------------------------------
    if (
      booking.status !== "PENDING" &&
      booking.status !== "CONFIRMED"
    ) {
      return res.status(400).json({
        message:
          `This booking cannot be cancelled because its current status is ${booking.status}.`,
      });
    }

    // -----------------------------------------------
    // CANCEL BOOKING
    // -----------------------------------------------
    booking.status = "CANCELLED";

    booking.responseNote =
      "Booking cancelled by the customer.";

    await booking.save();

    // -----------------------------------------------
    // RETURN UPDATED BOOKING
    // -----------------------------------------------
    const updatedBooking =
      await Booking.findById(
        booking._id
      )
        .populate(
          "workspace",
          "name workspaceType location pricing images"
        )
        .populate(
          "owner",
          "name email phone"
        );

    res.status(200).json({
      message:
        "Booking cancelled successfully.",
      booking: updatedBooking,
    });
  } catch (error) {
    console.error(
      "Cancel booking error:",
      error
    );

    res.status(500).json({
      message:
        "Server error while cancelling booking.",
    });
  }
};

// =====================================================
// EXPORT CONTROLLERS
// =====================================================
module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelMyBooking,
};