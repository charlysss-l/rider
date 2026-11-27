const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const { userRoom } = require("../utils/rooms");

module.exports = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("No token provided"));

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) return next(new Error("Invalid or expired token"));
      socket.user = decoded;
      next();
    });
  });

  io.on("connection", (socket) => {
    const { id, role } = socket.user;
    console.log(`Socket connected: ${socket.id} (user ${id}, role ${role})`);

    socket.join(userRoom(id));

    if (role === "rider") {
      pool
        .query("SELECT approval_status, is_online FROM rider_profiles WHERE user_id = $1", [id])
        .then((r) => {
          const p = r.rows[0];
          if (p?.approval_status === "approved" && p.is_online) socket.join("riders");
        })
        .catch((err) => console.error("Failed to check rider state:", err.message));
    }

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });

    socket.on("location_update", async (data) => {
      const { bookingId, lat, lng } = data || {};
      if (!bookingId || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
      if (role !== "rider") return;

      try {
        const result = await pool.query(
          "SELECT customer_id FROM bookings WHERE id = $1 AND rider_id = $2 AND status IN ('accepted', 'in_progress')",
          [bookingId, id]
        );
        if (result.rows.length === 0) return;

        io.notifyUser(result.rows[0].customer_id, "rider_location", { bookingId, lat, lng });
      } catch (err) {
        console.error("Failed to relay location:", err.message);
      }
    });

    socket.on("send_message", async (data) => {
      const { bookingId } = data || {};
      const content = typeof data?.content === "string" ? data.content.trim() : "";
      if (!bookingId || !content || content.length > 500) return;

      try {
        const bookingResult = await pool.query(
          `SELECT * FROM bookings
           WHERE id = $1 AND (customer_id = $2 OR rider_id = $2)
             AND status IN ('accepted', 'in_progress')`,
          [bookingId, id]
        );
        if (bookingResult.rows.length === 0) return;
        const booking = bookingResult.rows[0];

        const msgResult = await pool.query(
          "INSERT INTO messages (booking_id, sender_id, content) VALUES ($1, $2, $3) RETURNING *",
          [bookingId, id, content]
        );
        const message = msgResult.rows[0];

        const recipientId = booking.customer_id === id ? booking.rider_id : booking.customer_id;
        io.notifyUser(recipientId, "new_message", message);
        socket.emit("new_message", message);
      } catch (err) {
        console.error("Failed to send message:", err.message);
      }
    });
  });

  io.notifyUser = (userId, event, data) => {
    io.to(userRoom(userId)).emit(event, data);
  };
};
