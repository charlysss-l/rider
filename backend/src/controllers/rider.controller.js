const pool = require("../config/db");
const { userRoom } = require("../utils/rooms");

exports.submitDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const { licenseNumber, licenseDocUrl, governmentIdUrl, vehiclePlate, vehicleModel, vehicleDocUrl } = req.body;

    const result = await pool.query(
      `UPDATE rider_profiles
       SET license_number = $1,
           license_doc_url = $2,
           government_id_url = $3,
           vehicle_plate = $4,
           vehicle_model = $5,
           vehicle_doc_url = $6,
           approval_status = 'pending'
       WHERE user_id = $7
       RETURNING *`,
      [licenseNumber, licenseDocUrl, governmentIdUrl, vehiclePlate, vehicleModel, vehicleDocUrl, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Rider profile not found" });
    }

    res.json({ message: "Documents submitted, awaiting approval", profile: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query("SELECT * FROM rider_profiles WHERE user_id = $1", [userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Rider profile not found" });
    }

    res.json({ profile: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleOnlineStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { isOnline } = req.body;

    if (typeof isOnline !== "boolean") {
      return res.status(400).json({ message: "isOnline must be true or false" });
    }

    if (isOnline) {
      const check = await pool.query(
        "SELECT approval_status FROM rider_profiles WHERE user_id = $1",
        [userId]
      );
      if (check.rows[0]?.approval_status !== "approved") {
        return res.status(403).json({ message: "Your account is not approved yet" });
      }
    }

    const result = await pool.query(
      `UPDATE rider_profiles SET is_online = $1 WHERE user_id = $2 RETURNING *`,
      [isOnline, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Rider profile not found" });
    }

    const io = req.app.get("io");
    if (io) {
      if (isOnline) io.in(userRoom(userId)).socketsJoin("riders");
      else io.in(userRoom(userId)).socketsLeave("riders");
    }

    res.json({ message: `Rider is now ${isOnline ? "online" : "offline"}`, profile: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

