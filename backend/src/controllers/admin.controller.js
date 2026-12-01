const pool = require("../config/db");

exports.getPendingRiders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT rp.*, u.full_name, u.email, u.phone
       FROM rider_profiles rp
       JOIN users u ON u.id = rp.user_id
       WHERE rp.approval_status = 'pending'
         AND rp.license_number IS NOT NULL
       ORDER BY rp.id ASC`
    );
    res.json({ riders: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getApprovedRiders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          rp.*,
          u.full_name,
          u.email,
          u.phone
       FROM rider_profiles rp
       JOIN users u ON u.id = rp.user_id
       WHERE rp.approval_status = 'approved'
       ORDER BY rp.id DESC`
    );

    res.status(200).json({
      riders: result.rows
    });

  } catch (err) {
    console.error("APPROVED RIDERS ERROR:", err);
    res.status(500).json({
      message: "Failed to fetch approved riders"
    });
  }
};

exports.getRejectedRiders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          rp.*,
          u.full_name,
          u.email,
          u.phone
       FROM rider_profiles rp
       JOIN users u ON u.id = rp.user_id
       WHERE rp.approval_status = 'rejected'
       ORDER BY rp.id DESC`
    );

    res.status(200).json({
      riders: result.rows
    });

  } catch (err) {
    console.error("GET REJECTED RIDERS ERROR:", err);
    res.status(500).json({
      message: "Failed to fetch rejected riders"
    });
  }
};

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
