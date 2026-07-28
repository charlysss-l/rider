const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");
const {
  createBooking,
  getPendingBookings,
  acceptBooking,
  updateBookingStatus,
  getMyBookings
} = require("../controllers/booking.controller");

router.post("/", requireAuth, requireRole("customer"), createBooking);
router.get("/pending", requireAuth, requireRole("rider"), getPendingBookings);
router.patch("/:bookingId/accept", requireAuth, requireRole("rider"), acceptBooking);
router.patch("/:bookingId/status", requireAuth, updateBookingStatus);
router.get("/mine", requireAuth, getMyBookings);

module.exports = router;
