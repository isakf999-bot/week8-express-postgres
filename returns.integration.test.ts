import { describe, test, expect } from "vitest";
import { returnBook } from "./returns";

describe("Returns Integration Test", () => {
  test("returnBook returns a loan marked as returned", () => {
    const result = returnBook(1001);
    expect(result.returned).toBe(true);
    expect(result.title).toBe("dune");
  });
});
