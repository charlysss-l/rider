const request = require("supertest");
const app = require("../src/app");

describe("Auth endpoints", () => {
  test("POST /api/auth/register creates a new user", async () => {
    const uniqueEmail = `test_${Date.now()}@example.com`;

    const res = await request(app)
      .post("/api/auth/register")
      .send({
        fullName: "Vitest Test User",
        email: uniqueEmail,
        phone: `09${Date.now().toString().slice(-9)}`,
        password: "testpassword123",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe(uniqueEmail);
    expect(res.body.token).toBeDefined();
  });

  test("POST /api/auth/register fails with missing fields", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "incomplete@example.com" });

    expect(res.statusCode).toBe(400);
  });

  test("POST /api/auth/login fails with wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test2@test.com", password: "wrongpassword" });

    expect(res.statusCode).toBe(401);
  });
});
