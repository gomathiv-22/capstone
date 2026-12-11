import { describe, test, expect } from "@jest/globals";
import { canTransition } from "../../src/services/bookingService.js";
describe("booking transitions", () => {
  test("pending can be confirmed or cancelled", () => {
    expect(canTransition("pending", "confirmed")).toBe(true);
    expect(canTransition("pending", "cancelled")).toBe(true);
  });
  test("confirmed can be completed or cancelled", () => {
    expect(canTransition("confirmed", "completed")).toBe(true);
    expect(canTransition("confirmed", "cancelled")).toBe(true);
  });
  test("terminal states cannot transition", () => {
    expect(canTransition("completed", "cancelled")).toBe(false);
    expect(canTransition("cancelled", "confirmed")).toBe(false);
  });
});
