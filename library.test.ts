import { describe, test, expect } from "vitest";
import { findBook, checkOutBook, registerLoan } from "./library";

describe("findBook", () => {
  test("returns the book for dune", () => {
    expect(findBook("dune")).toEqual({ title: "dune", copiesAvailable: 3 });
  });

  test("returns foundation even with 0 copies", () => {
    expect(findBook("foundation")).toEqual({
      title: "foundation",
      copiesAvailable: 0,
    });
  });

  test("dune has 3 copies", () => {
    expect(findBook("dune").copiesAvailable).toBe(3);
  });

  test("throws for a book that is not in the catalogue", () => {
    expect(() => findBook("harry potter")).toThrow();
  });

  test("throws for a number", () => {
    expect(() => findBook(42)).toThrow();
  });
});

describe("checkOutBook", () => {
  test("returns a number", () => {
    const loanId = checkOutBook({ title: "dune", copiesAvailable: 3 });
    expect(typeof loanId).toBe("number");
  });

  test("returns a whole number", () => {
    const loanId = checkOutBook({ title: "dune", copiesAvailable: 3 });
    expect(Number.isInteger(loanId)).toBe(true);
  });

  test("returns a number between 1000 and 9999", () => {
    const loanId = checkOutBook({ title: "dune", copiesAvailable: 3 });
    expect(loanId).toBeGreaterThanOrEqual(1000);
    expect(loanId).toBeLessThanOrEqual(9999);
  });

  test("throws No copies available for foundation", () => {
    expect(() =>
      checkOutBook({ title: "foundation", copiesAvailable: 0 })
    ).toThrow("No copies available");
  });

  test("throws for an object without copiesAvailable", () => {
    expect(() => checkOutBook({ title: "dune" })).toThrow();
  });
});

describe("registerLoan", () => {
  test("returns a loan object", () => {
    expect(registerLoan(1234, "dune", 7)).toEqual({
      loanId: 1234,
      title: "dune",
      memberId: 7,
    });
  });

  test("throws when memberId is 0", () => {
    expect(() => registerLoan(1234, "dune", 0)).toThrow();
  });

  test("throws when the title is not in the catalogue", () => {
    expect(() => registerLoan(1234, "harry potter", 7)).toThrow();
  });
});
