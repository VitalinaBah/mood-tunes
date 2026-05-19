import { describe, it, expect } from "vitest";
describe("happy-dom smoke", () => {
  it("runs", () => {
    expect(document.body).toBeDefined();
    expect(1 + 1).toBe(2);
  });
});
