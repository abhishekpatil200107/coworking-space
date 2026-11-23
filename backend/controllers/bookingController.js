const Booking = require("../models/Booking");
const Workspace = require("../models/Workspace");
const AvailabilitySchedule = require("../models/AvailabilitySchedule");
const createNotification = require("../utils/createNotification");
const { markConverted } = require("../utils/searchAnalytics");
const { publishAvailabilityUpdate } = require("../utils/availabilityEvents");

const dayCodes = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const dateKey = (date) => date.toISOString().slice(0, 10);

const validateWorkspaceAvailability = async (workspaceId, start, end) => {
  const schedule = await AvailabilitySchedule.findOne({ workspace: workspaceId }).lean();
  // Workspaces created before availability was introduced remain bookable by default.
  if (!schedule) return null;

  const blocked = new Map(
    (schedule.blockedDates || []).map((item) => [dateKey(new Date(item.date)), item.reason])
  );
  const weekly = new Map((schedule.weekly || []).map((item) => [item.day, item]));
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  const lastDate = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));

  while (cursor <= lastDate) {
    const key = dateKey(cursor);
    const day = weekly.get(dayCodes[cursor.getUTCDay()]);
    if (blocked.has(key)) return `This workspace is unavailable on ${key}${blocked.get(key) ? ` (${blocked.get(key)})` : ""}.`;
    if (day && day.isOpen === false) return `This workspace is closed on ${key}.`;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return null;
};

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
    const todayKey = new Date().toISOString().slice(0, 10);

    if (dateKey(start) < todayKey) {
      return res.status(400).json({
        message:
          "Booking start date cannot be in the past.",
      });
    }

    const availabilityError = await validateWorkspaceAvailability(workspace._id, start, end);
    if (availabilityError) {
      return res.status(400).json({ message: availabilityError });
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
    await markConverted(req);
    publishAvailabilityUpdate(workspaceId, "booking-created");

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

    await createNotification({
      recipient: workspace.owner,
      type: "BOOKING_REQUEST",
      title: "New booking request",
      message: `A user submitted a booking request for ${workspace.name}.`,
      link: "/owner/bookings",
    });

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
    publishAvailabilityUpdate(booking.workspace, "booking-cancelled");

    await createNotification({
      recipient: booking.owner,
      type: "BOOKING_CANCELLED",
      title: "Booking cancelled",
      message: "A customer cancelled their booking request.",
      link: "/owner/bookings",
    });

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