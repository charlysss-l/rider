const pool = require("../config/db");

// Called internally when a booking is completed — processes the payment
exports.processPaymentForBooking = async (booking) => {
  const settingsResult = await pool.query("SELECT commission_rate FROM platform_settings WHERE id = 1");
  const commissionRate = parseFloat(settingsResult.rows[0].commission_rate);

  const amount = parseFloat(booking.estimated_fare);
  const platformFee = +(amount * commissionRate).toFixed(2);
  const riderEarnings = +(amount - platformFee).toFixed(2);

  const paymentResult = await pool.query(
    `INSERT INTO payments (booking_id, amount, commission_rate, rider_earnings, platform_fee, method, status)
     VALUES ($1, $2, $3, $4, $5, $6, 'paid')
     RETURNING *`,
    [booking.id, amount, commissionRate, riderEarnings, platformFee, booking.payment_method]
  );

  await pool.query(
    `INSERT INTO wallets (user_id, balance)
     VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE SET balance = wallets.balance + $2, updated_at = NOW()`,
    [booking.rider_id, riderEarnings]
  );

  return paymentResult.rows[0];
};

exports.getMyWallet = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query("SELECT * FROM wallets WHERE user_id = $1", [userId]);

    if (result.rows.length === 0) {
      return res.json({ wallet: { user_id: userId, balance: "0.00" } });
    }

    res.json({ wallet: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getPaymentByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const result = await pool.query("SELECT * FROM payments WHERE booking_id = $1", [bookingId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "No payment found for this booking" });
    }

    res.json({ payment: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};