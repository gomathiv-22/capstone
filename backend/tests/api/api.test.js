import { describe, test, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import app from "../../src/app.js";
import User from "../../src/models/User.js";
import Service from "../../src/models/Service.js";

let customerToken, adminToken, service;
beforeEach(async () => {
  const customer = await User.create({ name: "Customer", email: "customer@test.com", password: "CustomerPass123!" });
  const admin = await User.create({ name: "Admin", email: "admin@test.com", password: "AdminPass123!", role: "admin" });
  const loginCustomer = await request(app).post("/api/auth/login").send({ email: customer.email, password: "CustomerPass123!" });
  const loginAdmin = await request(app).post("/api/auth/login").send({ email: admin.email, password: "AdminPass123!" });

  customerToken = loginCustomer.body.data.token;
  adminToken = loginAdmin.body.data.token;
  service = await Service.create({ name: "Pipe Repair", description: "Repair common leaks", category: "plumbing", price: 500, durationMinutes: 45 });
});
describe("API", () => {
  test("registers a customer", async () => {
    const res = await request(app).post("/api/auth/register").send({ name: "New Person", email: "new@test.com", password: "NewPass123!" });
    expect(res.status).toBe(201);
    expect(res.body.data.user.password).toBeUndefined();
  });
  test("rejects invalid registration input", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "bad", password: "x" });
    expect(res.status).toBe(400);
  });
  test("protects customer routes", async () => {
    const res = await request(app).get("/api/bookings");
    expect(res.status).toBe(401);
  });
  test("forbids customer from admin service route", async () => {
    const res = await request(app).post("/api/services").set("Authorization", `Bearer ${customerToken}`).send({ name: "Test", description: "Testing service", category: "other", price: 1, durationMinutes: 30 });
    expect(res.status).toBe(403);
  });
  test("creates booking and rejects duplicate slot", async () => {
    const payload = { service: String(service._id), scheduledAt: new Date(Date.now() + 86400000).toISOString(), timeSlot: "10:00", notes: "Please call" };
    const first = await request(app).post("/api/bookings").set("Authorization", `Bearer ${customerToken}`).send(payload);
    expect(first.status).toBe(201);
    const second = await request(app).post("/api/bookings").set("Authorization", `Bearer ${customerToken}`).send(payload);
    expect(second.status).toBe(409);
  });
  test("AI endpoint works without a configured key using fallback", async () => {
    const res = await request(app).post("/api/ai/suggest").set("Authorization", `Bearer ${customerToken}`).send({ request: "My pipe is leaking water" });
    expect(res.status).toBe(200);
    expect(["ai", "fallback"]).toContain(res.body.data.source);
  });
});
