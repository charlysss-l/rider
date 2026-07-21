const pool = require("../config/db");

// Overall counts + what's happening right now
exports.getStats = async (req, res) => {
  try {
    const totalCustomers = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'customer'");
    const totalRiders = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'rider'");
    const activeRiders = await pool.query("SELECT COUNT(*) FROM rider_profiles WHERE is_online = true");
    const pendingApprovals = await pool.query("SELECT COUNT(*) FROM rider_profiles WHERE approval_status = 'pending'");
    const activeTrips = await pool.query(
      "SELECT COUNT(*) FROM bookings WHERE status IN ('accepted', 'in_progress')"
    );

    res.json({
      totalCustomers: parseInt(totalCustomers.rows[0].count),
      totalRiders: parseInt(totalRiders.rows[0].count),
      activeRiders: parseInt(activeRiders.rows[0].count),
      pendingApprovals: parseInt(pendingApprovals.rows[0].count),
      activeTrips: parseInt(activeTrips.rows[0].count),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Revenue totals, broken down by day/week/month
exports.getRevenue = async (req, res) => {
  try {
    const today = await pool.query(
      `SELECT COALESCE(SUM(platform_fee), 0) AS total
       FROM payments
       WHERE status = 'paid' AND created_at >= CURRENT_DATE`
    );

    const thisWeek = await pool.query(
      `SELECT COALESCE(SUM(platform_fee), 0) AS total
       FROM payments
       WHERE status = 'paid' AND created_at >= date_trunc('week', CURRENT_DATE)`
    );

    const thisMonth = await pool.query(
      `SELECT COALESCE(SUM(platform_fee), 0) AS total
       FROM payments
       WHERE status = 'paid' AND created_at >= date_trunc('month', CURRENT_DATE)`
    );

    const allTime = await pool.query(
      `SELECT COALESCE(SUM(platform_fee), 0) AS total FROM payments WHERE status = 'paid'`
    );

    res.json({
      today: parseFloat(today.rows[0].total),
      thisWeek: parseFloat(thisWeek.rows[0].total),
      thisMonth: parseFloat(thisMonth.rows[0].total),
      allTime: parseFloat(allTime.rows[0].total),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Ride completion/cancellation breakdown
exports.getRideStats = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT status, COUNT(*) AS count FROM bookings GROUP BY status`
    );

    const counts = {};
    let total = 0;
    result.rows.forEach(row => {
      counts[row.status] = parseInt(row.count);
      total += parseInt(row.count);
    });

    const completed = counts.completed || 0;
    const cancelled = counts.cancelled || 0;

    res.json({
      totalBookings: total,
      breakdown: counts,
      completionRate: total > 0 ? +((completed / total) * 100).toFixed(1) : 0,
      cancellationRate: total > 0 ? +((cancelled / total) * 100).toFixed(1) : 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};