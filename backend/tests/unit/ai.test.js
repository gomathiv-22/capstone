import { describe, test, expect, jest } from "@jest/globals";
import { classifyRequest } from "../../src/ai/keywordClassifier.js";
import { suggestionSchema } from "../../src/ai/aiSchema.js";
describe("AI helpers", () => {
  test("keyword fallback detects plumbing", () => {
    const result = classifyRequest("My kitchen pipe is leaking", []);
    expect(result.category).toBe("plumbing");
    expect(result.urgency).toBe("medium");
  });
  test("urgent keywords are high urgency", () => {
    expect(classifyRequest("There is smoke near the wiring", []).urgency).toBe("high");
  });
  test("AI parser schema rejects malformed shape", () => {
    expect(() => suggestionSchema.parse({ category: "plumbing", urgency: "urgent" })).toThrow();
  });
});
