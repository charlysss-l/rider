const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImQ3MDQwMjc5LTAyZjktNGViNC05OWY5LTk0MTViYTA5YjAyZiIsInJvbGUiOiJyaWRlciIsImlhdCI6MTc4NDUyODc3MCwiZXhwIjoxNzg0NTMyMzcwfQ.2VX7nXAPWO_9jGV5GrtOXK5XfenM-EtecOmR9s5KHjM";
const bookingId = "993d8814-54aa-4558-8d9a-4d1b938fe0dd";

const socket = io("http://localhost:5000", { auth: { token } });

socket.on("connect", () => {
  console.log("✓ Connected as rider! Socket ID:", socket.id);

  // Simulate sending GPS updates every 2 seconds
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
