// Run: node scripts/socket-test.js
const { io } = require("socket.io-client");

const HOST = process.env.HOST || "http://localhost:5000";
const API = `${HOST}/api`;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@test.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin1234";
const RUN = Date.now();

let passed = 0;
let failed = 0;
const sockets = [];

const check = (label, ok, extra = "") => {
  console.log(`  ${ok ? "✅" : "❌"} ${label}${ok ? "" : ` ${extra}`}`);
  ok ? passed++ : failed++;
};

const api = async (method, path, token, body) => {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};

const register = async (name, role) => {
  const email = `${name}.${RUN}@test.com`;
  const { data } = await api("POST", "/auth/register", null, {
    fullName: name, email, phone: "09171234567", password: "test1234", role,
  });
  return { token: data.token, email };
};

const connect = (token) =>
  new Promise((resolve, reject) => {
    const s = io(HOST, { auth: { token }, transports: ["websocket"] });
    sockets.push(s);
    s.on("connect", () => resolve(s));
    s.on("connect_error", reject);
  });

// Resolves with the payload, or null if nothing arrives in `ms`.
// Start waiting BEFORE you trigger the action.
const waitFor = (socket, event, ms = 2000) =>
  new Promise((resolve) => {
    const onEvent = (payload) => { clearTimeout(timer); resolve(payload); };
    const timer = setTimeout(() => { socket.off(event, onEvent); resolve(null); }, ms);
    socket.once(event, onEvent);
  });

const RIDE = {
  pickupAddress: "SM City Bacoor", pickupLat: 14.4, pickupLng: 120.9,
  destinationAddress: "Robinsons Imus", destinationLat: 14.38, destinationLng: 120.94,
  estimatedFare: 85, paymentMethod: "cash",
};
const DOCS = {
  licenseNumber: "N01-23-456789", vehiclePlate: "ABC 1234", vehicleModel: "Honda Click",
  licenseDocUrl: "https://example.com/l.jpg", governmentIdUrl: "https://example.com/id.jpg",
  vehicleDocUrl: "https://example.com/orcr.jpg",
};

async function main() {
  console.log("1. Setup");
  const cust1 = await register("sock-cust1", "customer");
  const cust2 = await register("sock-cust2", "customer");
  const rider1 = await register("sock-rider1", "rider"); // approved, starts offline
  const rider2 = await register("sock-rider2", "rider"); // never approved
  const admin = (await api("POST", "/auth/login", null, { email: ADMIN_EMAIL, password: ADMIN_PASSWORD })).data;

  await api("PUT", "/rider/documents", rider1.token, DOCS);
  const pending = await api("GET", "/admin/riders/pending", admin.token);
  const profileId = pending.data.riders.find((r) => r.email === rider1.email).id;
  await api("PATCH", `/admin/riders/${profileId}/approval`, admin.token, { status: "approved" });
  check("rider 1 approved", true);

  console.log("2. Connections");
  let refused = false;
  try { await connect("not-a-real-token"); } catch { refused = true; }
  check("a bad token is refused", refused);

  const r1 = await connect(rider1.token);
  const r2 = await connect(rider2.token);
  const c1 = await connect(cust1.token);
  const c2a = await connect(cust2.token);
  const c2b = await connect(cust2.token); // second tab of the same customer
  check("all sockets connected", [r1, r2, c1, c2a, c2b].every((s) => s.connected));

  console.log("3. Privacy: who receives new requests");
  let w1 = waitFor(r1, "new_booking");
  let w2 = waitFor(r2, "new_booking");
  const b1 = (await api("POST", "/bookings", cust1.token, RIDE)).data.booking;
  check("offline rider does NOT receive new_booking", (await w1) === null);
  check("unapproved rider does NOT receive new_booking", (await w2) === null);

  await api("PATCH", "/rider/online-status", rider1.token, { isOnline: true });
  w1 = waitFor(r1, "new_booking");
  w2 = waitFor(r2, "new_booking");
  const b2 = (await api("POST", "/bookings", cust2.token, RIDE)).data.booking;
  const got = await w1;
  check("online rider receives new_booking", got?.id === b2.id);
  check("unapproved rider still receives nothing", (await w2) === null);

  console.log("4. Live status updates");
  const gone = waitFor(r1, "booking_unavailable");
  const tabA = waitFor(c2a, "booking_status_changed");
  const tabB = waitFor(c2b, "booking_status_changed");
  await api("PATCH", `/bookings/${b2.id}/accept`, rider1.token);
  check("customer tab 1 sees 'accepted'", (await tabA)?.status === "accepted");
  check("customer tab 2 sees 'accepted' too", (await tabB)?.status === "accepted");
  check("riders are told the request is gone (LIVE-6)", (await gone)?.id === b2.id);

  const started = waitFor(c2a, "booking_status_changed");
  await api("PATCH", `/bookings/${b2.id}/status`, rider1.token, { status: "in_progress" });
  check("customer sees 'in_progress'", (await started)?.status === "in_progress");

  const done = waitFor(c2a, "booking_status_changed");
  await api("PATCH", `/bookings/${b2.id}/status`, rider1.token, { status: "completed" });
  check("customer sees 'completed'", (await done)?.status === "completed");

  console.log("5. Cancelling a pending request");
  const gone2 = waitFor(r1, "booking_unavailable");
  await api("PATCH", `/bookings/${b1.id}/status`, cust1.token, { status: "cancelled" });
  check("riders are told it was cancelled (LIVE-6)", (await gone2)?.id === b1.id);
}

main()
  .catch((err) => { console.error("Test crashed:", err.message); failed++; })
  .finally(() => {
    sockets.forEach((s) => s.close());
    console.log(`\nPassed: ${passed}   Failed: ${failed}`);
    process.exit(failed === 0 ? 0 : 1);
  });
  