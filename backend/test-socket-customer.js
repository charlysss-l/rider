const { io } = require("socket.io-client");

const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImIwNWY4M2Q5LWI3OWEtNDRlNC05ZWI1LWI4YmEyODE3MDk3NSIsInJvbGUiOiJjdXN0b21lciIsImlhdCI6MTc4NjYwODcxMSwiZXhwIjoxNzg2NjEyMzExfQ.smpWDIVbdOx2hIcGcHAtnG6jQtTexfpZLDF2cTSl9CI";
const bookingId = "05b070fd-fb24-46ee-994a-1912465983eb";

const socket = io("http://localhost:5000", { auth: { token } });

socket.on("connect", () => {
  console.log("✓ Connected as CUSTOMER! Socket ID:", socket.id);
  console.log("Type a message and press Enter to send.");
});

socket.on("new_message", (msg) => {
  console.log(`💬 ${msg.sender_id}: ${msg.content}`);
});

socket.on("connect_error", (err) => {
  console.log("✗ Connection failed:", err.message);
});

process.stdin.on("data", (input) => {
  const content = input.toString().trim();
  if (content) {
    socket.emit("send_message", { bookingId, content });
  }
});
