const pool = require("../config/db");

exports.submitRating = async (req, res) => {
  try {
    const raterId = req.user.id;
    const { bookingId, stars, comment } = req.body;

    if (!bookingId || !stars || stars < 1 || stars > 5) {
      return res.status(400).json({ message: "bookingId and stars (1-5) are required" });
    }

    const bookingResult = await pool.query(
      `SELECT * FROM bookings WHERE id = $1 AND status = 'completed'`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ message: "Completed booking not found" });
    }

    const booking = bookingResult.rows[0];

    let ratedUser;
    if (booking.customer_id === raterId) {
      ratedUser = booking.rider_id;
    } else if (booking.rider_id === raterId) {
      ratedUser = booking.customer_id;
    } else {
      return res.status(403).json({ message: "You are not part of this booking" });
    }

    const result = await pool.query(
      `INSERT INTO ratings (booking_id, rated_by, rated_user, stars, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [bookingId, raterId, ratedUser, stars, comment || null]
    );

    const avgResult = await pool.query(
      `SELECT AVG(stars) AS avg_stars FROM ratings WHERE rated_user = $1`,
      [ratedUser]
    );
    const newAvg = parseFloat(avgResult.rows[0].avg_stars).toFixed(2);

    await pool.query(
      `UPDATE rider_profiles SET rating_avg = $1 WHERE user_id = $2`,
      [newAvg, ratedUser]
    );

    res.status(201).json({ message: "Rating submitted", rating: result.rows[0] });
  } catch (err) {
    if (err.code === "23505") { // unique_violation
      return res.status(409).json({ message: "This booking has already been rated" });
    }
    res.status(500).json({ error: err.message });
  }
};

exports.getRatingsForUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      `SELECT r.*, u.full_name AS rater_name
       FROM ratings r
       JOIN users u ON u.id = r.rated_by
       WHERE r.rated_user = $1
       ORDER BY r.created_at DESC`,
      [userId]
    );
    res.json({ ratings: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
