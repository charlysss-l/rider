const pool = require("../config/db");

exports.getSettings = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM platform_settings WHERE id = 1");
    res.json({ settings: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCommissionRate = async (req, res) => {
  try {
    const { commissionRate } = req.body;

    if (commissionRate === undefined || commissionRate < 0 || commissionRate > 1) {
      return res.status(400).json({ message: "commissionRate must be a number between 0 and 1" });
    }

    const result = await pool.query(
      `UPDATE platform_settings SET commission_rate = $1, updated_at = NOW() WHERE id = 1 RETURNING *`,
      [commissionRate]
    );

    res.json({ message: "Commission rate updated", settings: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
