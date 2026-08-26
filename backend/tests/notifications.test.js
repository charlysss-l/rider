const request = require("supertest");
const app = require("../src/app");

describe("Notifications endpoints", () => {
  let customerToken;
  let riderToken;
  let bookingId;

  beforeAll(async () => {
    const customerLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "test2@test.com", password: "secret123" });
    customerToken = customerLogin.body.token;

    const riderLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "rider2@test.com", password: "riderpass123" });
    riderToken = riderLogin.body.token;

    const bookingRes = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        pickupAddress: "Notif Test Pickup",
        pickupLat: 14.6,
        pickupLng: 121.0,
        destinationAddress: "Notif Test Dest",
        destinationLat: 14.65,
        destinationLng: 121.05,
        estimatedFare: 80,
        paymentMethod: "cash",
      });
    bookingId = bookingRes.body.booking.id;

    await request(app)
      .patch(`/api/bookings/${bookingId}/accept`)
      .set("Authorization", `Bearer ${riderToken}`);
  });

  test("Customer receives a notification when their booking is accepted", async () => {
    const res = await request(app)
      .get("/api/notifications")
      .set("Authorization", `Bearer ${customerToken}`);

    expect(res.statusCode).toBe(200);

    const found = res.body.notifications.find(
      (n) => n.type === "booking_accepted" && n.message.includes("accepted your booking")
    );
    expect(found).toBeDefined();
    expect(found.is_read).toBe(false);
  });

  test("Marking a notification as read updates is_read", async () => {
    const listRes = await request(app)
      .get("/api/notifications")
      .set("Authorization", `Bearer ${customerToken}`);

    const notificationId = listRes.body.notifications[0].id;

    const res = await request(app)
      .patch(`/api/notifications/${notificationId}/read`)
      .set("Authorization", `Bearer ${customerToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.notification.is_read).toBe(true);
  });

  test("A user cannot mark another user's notification as read", async () => {
    const listRes = await request(app)
      .get("/api/notifications")
      .set("Authorization", `Bearer ${customerToken}`);

    const customerNotificationId = listRes.body.notifications[0].id;

    const res = await request(app)
      .patch(`/api/notifications/${customerNotificationId}/read`)
      .set("Authorization", `Bearer ${riderToken}`);

    expect(res.statusCode).toBe(404);
  });

  test("Unauthenticated request to view notifications is rejected", async () => {
    const res = await request(app).get("/api/notifications");
    expect(res.statusCode).toBe(401);
  });
});
