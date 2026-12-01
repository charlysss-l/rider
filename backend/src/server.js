const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

const allowedOrigins = ["http://localhost:5173", process.env.CLIENT_URL].filter(Boolean);

const io = new Server(server, {
  cors: { origin: allowedOrigins },
});

app.set("io", io);

require("./sockets/index")(io);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
