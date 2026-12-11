import { describe, test, expect, beforeEach } from "@jest/globals";
import Booking from "../../src/models/Booking.js";
import User from "../../src/models/User.js";
import Service from "../../src/models/Service.js";
import { ensureSlotAvailable } from "../../src/services/bookingService.js";
describe("slot availability", () => {
  let user, service, scheduledAt;
  beforeEach(async () => {
    user = await User.create({ name: "Tester", email: "t@example.com", password: "password123" });
    service = await Service.create({ name: "Pipe Repair", description: "Repair leaks", category: "plumbing", price: 10, durationMinutes: 30 });
    scheduledAt = new Date(Date.now() + 86400000);
  });
  test("detects an existing active booking", async () => {
    await Booking.create({ customer: user._id, service: service._id, scheduledAt, timeSlot: "09:00", status: "pending" });
    await expect(ensureSlotAvailable({ service: service._id, scheduledAt, timeSlot: "09:00" })).rejects.toMatchObject({ statusCode: 409 });
  });
});
