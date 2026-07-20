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