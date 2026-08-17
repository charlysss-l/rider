const request = require("supertest");
const app = require("../src/app");

describe("Booking endpoints", () => {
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
  });

  test("Customer can create a booking", async () => {
    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        pickupAddress: "Test Pickup",
        pickupLat: 14.6,
        pickupLng: 121.0,
        destinationAddress: "Test Destination",
        destinationLat: 14.65,
        destinationLng: 121.05,
        estimatedFare: 150,
        paymentMethod: "cash",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.booking.status).toBe("pending");
    bookingId = res.body.booking.id; 
  });

  test("Rider can accept a pending booking", async () => {
    const res = await request(app)
      .patch(`/api/bookings/${bookingId}/accept`)
      .set("Authorization", `Bearer ${riderToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.booking.status).toBe("accepted");
  });

  test("A second accept attempt on the same booking fails", async () => {
    const res = await request(app)
      .patch(`/api/bookings/${bookingId}/accept`)
      .set("Authorization", `Bearer ${riderToken}`);

    expect(res.statusCode).toBe(409);
    expect(res.body.message).toBe("Booking no longer available");
  });


  test("Customer cannot create a booking without pickup address", async () => {
    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ destinationAddress: "Somewhere" });

    expect(res.statusCode).toBe(400);
  });

  test("Unauthenticated request to create a booking is rejected", async () => {
    const res = await request(app)
        .post("/api/bookings")
        .send({ pickupAddress: "X", destinationAddress: "Y" });
    
    expect(res.statusCode).toBe(401);
  });
});
