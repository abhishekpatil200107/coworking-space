const express = require("express");
const { listUsers, updateUserStatus, listBookings } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();
router.use(protect, authorizeRoles("ADMIN"));
router.get("/users", listUsers);
router.patch("/users/:id/status", updateUserStatus);
router.get("/bookings", listBookings);

module.exports = router;