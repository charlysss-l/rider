const request = require("supertest");
const app = require("../src/app");

describe("Payments endpoints", () => {
  let customerToken;
  let riderToken;
  let adminToken;
  let bookingId;
  let walletBalanceBefore;

  beforeAll(async () => {
    const customerLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "test2@test.com", password: "secret123" });
    customerToken = customerLogin.body.token;

    const riderLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "rider2@test.com", password: "riderpass123" });
    riderToken = riderLogin.body.token;

    const adminLogin = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@test.com", password: "adminpass123" });
    adminToken = adminLogin.body.token;

    const walletBefore = await request(app)
      .get("/api/payments/wallet")
      .set("Authorization", `Bearer ${riderToken}`);
    walletBalanceBefore = parseFloat(walletBefore.body.wallet.balance);
  });

  test("Admin can view current commission rate", async () => {
    const res = await request(app)
      .get("/api/admin/settings")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.settings.commission_rate).toBeDefined();
  });

  test("Completing a booking creates a correct payment record", async () => {
    const bookingRes = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        pickupAddress: "Payment Test Pickup",
        pickupLat: 14.6,
        pickupLng: 121.0,
        destinationAddress: "Payment Test Dest",
        destinationLat: 14.65,
        destinationLng: 121.05,
        estimatedFare: 100,
        paymentMethod: "online",
      });
    bookingId = bookingRes.body.booking.id;

    await request(app)
      .patch(`/api/bookings/${bookingId}/accept`)
      .set("Authorization", `Bearer ${riderToken}`);

    await request(app)
      .patch(`/api/bookings/${bookingId}/status`)
      .set("Authorization", `Bearer ${riderToken}`)
      .send({ status: "completed" });

    const paymentRes = await request(app)
      .get(`/api/payments/booking/${bookingId}`)
      .set("Authorization", `Bearer ${riderToken}`);

    expect(paymentRes.statusCode).toBe(200);
    expect(paymentRes.body.payment.status).toBe("paid");

    // Confirm the math: rider_earnings + platform_fee should equal the original amount
    const { amount, rider_earnings, platform_fee } = paymentRes.body.payment;
    const total = parseFloat(rider_earnings) + parseFloat(platform_fee);
    expect(total).toBeCloseTo(parseFloat(amount), 2);
  });

  test("Rider's wallet balance increases after payment", async () => {
    const walletAfter = await request(app)
      .get("/api/payments/wallet")
      .set("Authorization", `Bearer ${riderToken}`);

    const newBalance = parseFloat(walletAfter.body.wallet.balance);
    expect(newBalance).toBeGreaterThan(walletBalanceBefore);
  });

  test("Non-admin cannot update commission rate", async () => {
    const res = await request(app)
      .patch("/api/admin/settings/commission")
      .set("Authorization", `Bearer ${riderToken}`)
      .send({ commissionRate: 0.3 });

    expect(res.statusCode).toBe(403);
  });
});
