const pool = require("../config/db");

// Admin views all riders pending approval
exports.getPendingRiders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT rp.*, u.full_name, u.email, u.phone
       FROM rider_profiles rp
       JOIN users u ON u.id = rp.user_id
       WHERE rp.approval_status = 'pending'`
    );
    res.json({ riders: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin approves or rejects a specific rider
exports.updateRiderApproval = async (req, res) => {
  try {
    const { riderId } = req.params;
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
    }

    const result = await pool.query(
      `UPDATE rider_profiles SET approval_status = $1 WHERE id = $2 RETURNING *`,
      [status, riderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Rider not found" });
    }

    res.json({ message: `Rider ${status}`, profile: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};