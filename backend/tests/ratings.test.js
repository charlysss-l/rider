const request = require("supertest");
const app = require("../src/app");

describe("Ratings endpoints", () => {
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
        pickupAddress: "Rating Test Pickup",
        pickupLat: 14.6,
        pickupLng: 121.0,
        destinationAddress: "Rating Test Dest",
        destinationLat: 14.65,
        destinationLng: 121.05,
        estimatedFare: 100,
        paymentMethod: "cash",
      });
    bookingId = bookingRes.body.booking.id;

    await request(app)
      .patch(`/api/bookings/${bookingId}/accept`)
      .set("Authorization", `Bearer ${riderToken}`);

    await request(app)
      .patch(`/api/bookings/${bookingId}/status`)
      .set("Authorization", `Bearer ${riderToken}`)
      .send({ status: "completed" });
  });

  test("Customer can rate the rider on a completed booking", async () => {
    const res = await request(app)
      .post("/api/ratings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ bookingId, stars: 5, comment: "Great ride!" });

    expect(res.statusCode).toBe(201);
    expect(res.body.rating.stars).toBe(5);
  });

  test("Duplicate rating on the same booking is rejected", async () => {
    const res = await request(app)
      .post("/api/ratings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ bookingId, stars: 3 });

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe("This booking has already been rated");
  });

  test("Rating with invalid stars (out of range) is rejected", async () => {
    const res = await request(app)
      .post("/api/ratings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ bookingId, stars: 10 });

    expect(res.statusCode).toBe(400);
  });

  test("Rating without a bookingId is rejected", async () => {
    const res = await request(app)
      .post("/api/ratings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ stars: 5 });

    expect(res.statusCode).toBe(400);
  });
});
