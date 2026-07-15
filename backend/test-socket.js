const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImQ3MDQwMjc5LTAyZjktNGViNC05OWY5LTk0MTViYTA5YjAyZiIsInJvbGUiOiJyaWRlciIsImlhdCI6MTc4NDEwMjYwNiwiZXhwIjoxNzg0MTA2MjA2fQ.qKpHSv8jHkcTl4DDM4fOY6yrsZUu7oI5_OlYRvoEDVg";

const socket = io("http://localhost:5000", {
  auth: { token }
});

socket.on("connect", () => {
  console.log("✓ Connected as rider! Socket ID:", socket.id);
  console.log("Listening for new bookings...");
});

socket.on("new_booking", (booking) => {
  console.log("🔔 New booking received!", booking);
});

socket.on("connect_error", (err) => {
  console.log("✗ Connection failed:", err.message);
});