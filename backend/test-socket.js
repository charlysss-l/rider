const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImIwNWY4M2Q5LWI3OWEtNDRlNC05ZWI1LWI4YmEyODE3MDk3NSIsInJvbGUiOiJjdXN0b21lciIsImlhdCI6MTc4NDUyNzYyMCwiZXhwIjoxNzg0NTMxMjIwfQ.IYNmHJaIpwi6y3ViRS8HfFIYD47BYyG5pe4G9yfSvw8";

const socket = io("http://localhost:5000", { auth: { token } });

socket.on("connect", () => {
  console.log("✓ Connected as customer! Socket ID:", socket.id);
  console.log("Listening for booking status changes...");
});

socket.on("booking_status_changed", (booking) => {
  console.log("🔔 Booking status changed! New status:", booking.status);
});

socket.on("connect_error", (err) => {
  console.log("✗ Connection failed:", err.message);
});