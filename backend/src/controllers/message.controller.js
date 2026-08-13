const pool = require("../config/db");

exports.getMessagesForBooking = async (req, res) => {
  try {
    const userId = req.user.id;
    const { bookingId } = req.params;

    // Confirm this user is actually part of this booking before showing messages
    const bookingResult = await pool.query(
      "SELECT * FROM bookings WHERE id = $1 AND (customer_id = $2 OR rider_id = $2)",
      [bookingId, userId]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(403).json({ message: "You are not part of this booking" });
    }

    const result = await pool.query(
      "SELECT * FROM messages WHERE booking_id = $1 ORDER BY created_at ASC",
      [bookingId]
    );

    res.json({ messages: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
