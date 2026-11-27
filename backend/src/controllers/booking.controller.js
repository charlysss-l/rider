const pool = require("../config/db");
const { processPaymentForBooking } = require("./payment.controller");
const notify = require("../utils/notify");

const getRiderState = async (userId) => {
  const r = await pool.query(
    "SELECT approval_status, is_online FROM rider_profiles WHERE user_id = $1",
    [userId]
  );

  return r.rows[0];
};

exports.createBooking = async (req, res) => {
  try {
    const customerId = req.user.id;

    const {
      pickupAddress,
      pickupLat,
      pickupLng,
      destinationAddress,
      destinationLat,
      destinationLng,
      estimatedFare,
      paymentMethod,
    } = req.body;

    if (!pickupAddress || !destinationAddress) {
      return res.status(400).json({
        message: "Pickup and destination addresses are required",
      });
    }

    const open = await pool.query(
      `SELECT 1 FROM bookings
      WHERE customer_id = $1 AND status IN ('pending', 'accepted', 'in_progress') LIMIT 1`,
      [customerId]
    );
    if (open.rows.length > 0) {
      return res.status(409).json({ message: "You already have an active ride" });
    }

    const validMethods = ["cash", "online"];
    const method = validMethods.includes(paymentMethod)
      ? paymentMethod
      : "cash";

    const result = await pool.query(
      `INSERT INTO bookings
        (customer_id, pickup_address, pickup_lat, pickup_lng,
         destination_address, destination_lat, destination_lng,
         estimated_fare, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        customerId,
        pickupAddress,
        pickupLat,
        pickupLng,
        destinationAddress,
        destinationLat,
        destinationLng,
        estimatedFare,
        method,
      ]
    );

    const booking = result.rows[0];

    const io = req.app.get("io");

    if (io) {
      io.to("riders").emit("new_booking", booking);
    }

    res.status(201).json({
      message: "Booking created",
      booking,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPendingBookings = async (req, res) => {
  try {
    const rider = await getRiderState(req.user.id);

    if (!rider || rider.approval_status !== "approved") {
      return res.status(403).json({
        message: "Your account is not approved yet",
      });
    }

    if (!rider.is_online) {
      return res.status(403).json({
        message: "Go online to view available rides",
      });
    }

    const result = await pool.query(
      `SELECT * FROM bookings
       WHERE status = 'pending'
       ORDER BY created_at ASC`
    );

    res.json({ bookings: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.acceptBooking = async (req, res) => {
  try {
    const riderId = req.user.id;
    const { bookingId } = req.params;

    const rider = await getRiderState(riderId);

    if (!rider || rider.approval_status !== "approved") {
      return res.status(403).json({
        message: "Your account is not approved yet",
      });
    }

    if (!rider.is_online) {
      return res.status(403).json({
        message: "Go online to accept rides",
      });
    }

    const busy = await pool.query(
      `SELECT 1 FROM bookings
       WHERE rider_id = $1
       AND status IN ('accepted', 'in_progress')
       LIMIT 1`,
      [riderId]
    );

    if (busy.rows.length > 0) {
      return res.status(409).json({
        message: "Finish your current ride first",
      });
    }

    const result = await pool.query(
      `UPDATE bookings
       SET rider_id = $1,
           status = 'accepted',
           updated_at = NOW()
       WHERE id = $2
       AND status = 'pending'
       RETURNING *`,
      [riderId, bookingId]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        message: "Booking no longer available",
      });
    }

    const booking = result.rows[0];

    const io = req.app.get("io");

    if (io) {
      io.to("riders").emit("booking_unavailable", {
        id: booking.id,
      });

      io.notifyUser(
        booking.customer_id,
        "booking_status_changed",
        booking
      );
    }

    await notify(
      io,
      booking.customer_id,
      "Ride Accepted",
      "A rider has accepted your booking!",
      "booking_accepted"
    );

    res.json({
      message: "Booking accepted",
      booking,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;
    const { id: userId, role } = req.user;

    if (!["in_progress", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    const existing = await pool.query(
      "SELECT * FROM bookings WHERE id = $1",
      [bookingId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    const current = existing.rows[0];

    const isCustomer =
      role === "customer" && current.customer_id === userId;

    const isRider =
      role === "rider" && current.rider_id === userId;

    if (!isCustomer && !isRider) {
      return res.status(403).json({
        message: "You are not part of this booking",
      });
    }

    const allowed = {
      customer: {
        pending: ["cancelled"],
        accepted: ["cancelled"],
      },
      rider: {
        accepted: ["in_progress", "cancelled"],
        in_progress: ["completed"],
      },
    };

    if (!allowed[role]?.[current.status]?.includes(status)) {
      return res.status(400).json({
        message: `You can't change a ${current.status} booking to ${status}`,
      });
    }

    const result = await pool.query(
      `UPDATE bookings
       SET status = $1,
           updated_at = NOW()
       WHERE id = $2
       AND status = $3
       RETURNING *`,
      [status, bookingId, current.status]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        message: "This booking was just updated. Please refresh.",
      });
    }

    const booking = result.rows[0];

    const io = req.app.get("io");

    if (
      io &&
      status === "cancelled" &&
      current.status === "pending"
    ) {
      io.to("riders").emit("booking_unavailable", {
        id: booking.id,
      });
    }

    if (status === "completed") {
      await processPaymentForBooking(booking);

      await notify(
        io,
        booking.customer_id,
        "Ride Completed",
        "Your ride has been completed. Thanks for riding with us!",
        "booking_completed"
      );
    } else if (status === "cancelled") {
      const otherUserId = isCustomer
        ? booking.rider_id
        : booking.customer_id;

      if (otherUserId) {
        await notify(
          io,
          otherUserId,
          "Ride Cancelled",
          "The booking was cancelled.",
          "booking_cancelled"
        );
      }
    }

    if (io) {
      io.notifyUser(
        booking.customer_id,
        "booking_status_changed",
        booking
      );

      if (booking.rider_id) {
        io.notifyUser(
          booking.rider_id,
          "booking_status_changed",
          booking
        );
      }
    }

    res.json({
      message: `Booking updated to ${status}`,
      booking,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    const column = role === "rider" ? "rider_id" : "customer_id";

    const result = await pool.query(
      `SELECT * FROM bookings
       WHERE ${column} = $1
       ORDER BY created_at DESC`,
      [userId]
    );

    res.json({ bookings: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
