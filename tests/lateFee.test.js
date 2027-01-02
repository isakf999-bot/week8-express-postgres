import { describe, it, expect } from "vitest";
import { lateFee } from "../utils/lateFee.js";

describe("lateFee", () => {
  it("is 0 when the book is not late", () => {
    expect(lateFee(0)).toBe(0);
  });

  it("is 10 per day", () => {
    expect(lateFee(5)).toBe(50);
  });

  it("is never more than 300", () => {
    expect(lateFee(31)).toBe(300);
  });
});
