const { io } = require("socket.io-client");

const token = "PASTE_FRESH_CUSTOMER_TOKEN_HERE";

const socket = io("http://localhost:5000", { auth: { token } });

socket.on("connect", () => {
  console.log("✓ Connected as customer! Listening for rider location...");
});

socket.on("rider_location", (data) => {
  console.log("📍 Rider location update:", data);
});

socket.on("connect_error", (err) => {
  console.log("✗ Connection failed:", err.message);
});
