const pool = require("../config/db");
const { processPaymentForBooking } = require("./payment.controller");
const notify = require("../utils/notify");

exports.createBooking = async (req, res) => {
  try {
    const customerId = req.user.id;
    const {
      pickupAddress, pickupLat, pickupLng,
      destinationAddress, destinationLat, destinationLng,
      estimatedFare, paymentMethod
    } = req.body;

    if (!pickupAddress || !destinationAddress) {
      return res.status(400).json({ message: "Pickup and destination addresses are required" });
    }

    const validMethods = ["cash", "online"];
    const method = validMethods.includes(paymentMethod) ? paymentMethod : "cash";

    const result = await pool.query(
      `INSERT INTO bookings
        (customer_id, pickup_address, pickup_lat, pickup_lng,
         destination_address, destination_lat, destination_lng, estimated_fare, payment_method)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [customerId, pickupAddress, pickupLat, pickupLng, destinationAddress, destinationLat, destinationLng, estimatedFare, method]
    );

    const booking = result.rows[0];

    const io = req.app.get("io");
    if (io) {
      io.to("riders").emit("new_booking", booking);
    }

    res.status(201).json({ message: "Booking created", booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPendingBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM bookings WHERE status = 'pending' ORDER BY created_at ASC`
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

    const result = await pool.query(
      `UPDATE bookings
       SET rider_id = $1, status = 'accepted', updated_at = NOW()
       WHERE id = $2 AND status = 'pending'
       RETURNING *`,
      [riderId, bookingId]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({ message: "Booking no longer available" });
    }

    const booking = result.rows[0];

    const io = req.app.get("io");
    if (io) {
      io.notifyUser(booking.customer_id, "booking_status_changed", booking);
    }
    await notify(io, booking.customer_id, "Ride Accepted", "A rider has accepted your booking!", "booking_accepted");

    res.json({ message: "Booking accepted", booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;
    const validStatuses = ["in_progress", "completed", "cancelled"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await pool.query(
      `UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, bookingId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const booking = result.rows[0];
    const io = req.app.get("io");

    if (status === "completed") {
      await processPaymentForBooking(booking);
      await notify(io, booking.customer_id, "Ride Completed", "Your ride has been completed. Thanks for riding with us!", "booking_completed");
    } else if (status === "cancelled") {
      await notify(io, booking.customer_id, "Ride Cancelled", "Your booking was cancelled.", "booking_cancelled");
    }

    if (io) {
      io.notifyUser(booking.customer_id, "booking_status_changed", booking);
    }

    res.json({ message: `Booking updated to ${status}`, booking });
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
      `SELECT * FROM bookings WHERE ${column} = $1 ORDER BY created_at DESC`,
      [userId]
    );

    res.json({ bookings: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
