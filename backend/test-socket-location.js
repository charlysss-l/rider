const { io } = require("socket.io-client");

const token = "PASTE_FRESH_RIDER_TOKEN_HERE";
const bookingId = "PASTE_AN_ACCEPTED_BOOKING_ID_HERE";

const socket = io("http://localhost:5000", { auth: { token } });

socket.on("connect", () => {
  console.log("✓ Connected as rider! Socket ID:", socket.id);

  let lat = 14.60;
  let lng = 121.00;

  setInterval(() => {
    lat += 0.0005;
    lng += 0.0005;
    console.log(`📍 Sending location: ${lat}, ${lng}`);
    socket.emit("location_update", { bookingId, lat, lng });
  }, 2000);
});

socket.on("connect_error", (err) => {
  console.log("✗ Connection failed:", err.message);
});
