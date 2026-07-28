const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImIwNWY4M2Q5LWI3OWEtNDRlNC05ZWI1LWI4YmEyODE3MDk3NSIsInJvbGUiOiJjdXN0b21lciIsImlhdCI6MTc4NDUyODY5OSwiZXhwIjoxNzg0NTMyMjk5fQ.eYW0wKdCQgXikWfVYRiP8Y2Q8PqfR7j9vxyCIowvj5U";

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
