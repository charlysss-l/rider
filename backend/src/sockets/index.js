const jwt = require("jsonwebtoken");

const connectedUsers = new Map();

module.exports = (io) => {
    io.use((sockets, next) => {
        const token = sockets.handshake.auth?.token;

        if (!token) {
            return next(new Error("No token provided"));
        }
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                return next(new Error("Invalid or expired token"));
            }
            sockets.user = decoded;
            next();
        });
    });

    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id} (user ${socket.user.id}, role ${socket.user.role})`);

        connectedUsers.set(socket.user.id, socket.id);
        if (socket.user.role === "rider") {
            socket.join("riders");
        }

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.id}`);
            connectedUsers.delete(socket.user.id);
        });

        socket.on("location_update", async (data) => {
            const { bookingId, lat, lng } = data;

            if (!bookingId || lat === undefined || lng === undefined) return;

            if (socket.user.role !== "rider") return;

            const pool = require("../config/db");
            try {
                const result = await pool.query(
                    "SELECT customer_id FROM bookings WHERE id = $1 AND rider_id = $2",
                    [bookingId, socket.user.id]
                );

                if (result.rows.length === 0) return;

                const customerId = result.rows[0].customer_id;

                io.notifyUser(customerId, "rider_location", { bookingId, lat, lng });
            } catch (err) {
                console.log("Failed to relay location:", err.message);
            }
        });

        socket.on("send_message", async (data) => {
            const { bookingId, content } = data;

            if (!bookingId || !content) return;

            const pool = require("../config/db");
            try {
                const bookingResult = await pool.query(
                    "SELECT * FROM bookings WHERE id = $1 AND (customer_id = $2 OR rider_id = $2)",
                    [bookingId, socket.user.id]
                );

                if (bookingResult.rows.length === 0) return;

                const booking = bookingResult.rows[0];

                const msgResult = await pool.query(
                    `INSERT INTO messages (booking_id, sender_id, content) VALUES ($1, $2, $3) RETURNING *`,
                    [bookingId, socket.user.id, content]
                );
                const message = msgResult.rows[0];

                const recipientId = booking.customer_id === socket.user.id ? booking.rider_id : booking.customer_id;
                io.notifyUser(recipientId, "new_message", message);

                socket.emit("new_message", message);
            } catch (err) {
                console.error("Failed to send message:", err.message);
            }
        });
    });

    io.notifyUser = (userId, event, data) => {
        const socketId = connectedUsers.get(userId);
        if (socketId) {
            io.to(socketId).emit(event, data);
            return true;
        }
        return false;
    };
};
