import { describe, test, expect } from "vitest";
import { borrowBook } from "./library";

describe("borrowBook integration", () => {
  test("returns a loan with the right title and member id", () => {
    const loan = borrowBook("dune", 7);
    expect(loan.title).toBe("dune");
    expect(loan.memberId).toBe(7);
  });

  test("the loanId is a number between 1000 and 9999", () => {
    const loan = borrowBook("dune", 7);
    expect(loan.loanId).toBeGreaterThanOrEqual(1000);
    expect(loan.loanId).toBeLessThanOrEqual(9999);
  });

  test("throws No copies available for foundation", () => {
    expect(() => borrowBook("foundation", 7)).toThrow("No copies available");
  });

  test("throws for a negative member id", () => {
    expect(() => borrowBook("dune", -1)).toThrow();
  });
});
