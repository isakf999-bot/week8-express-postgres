import { describe, test, expect } from "vitest";
import {
  PizzaTypeSchema,
  PizzaSchema,
  AmountSchema,
  OrderIdSchema,
} from "./pizzashop";

describe("Schema Unit Tests", () => {
  test("PizzaTypeSchema accepts margherita", () => {
    expect(PizzaTypeSchema.parse("margherita")).toBe("margherita");
  });

  test("PizzaTypeSchema throws for a capital M", () => {
    expect(() => PizzaTypeSchema.parse("Margherita")).toThrow();
  });

  test("PizzaSchema returns an equal object", () => {
    expect(PizzaSchema.parse({ type: "pepperoni", price: 120 })).toEqual({
      type: "pepperoni",
      price: 120,
    });
  });

  test("PizzaSchema throws when the price is missing", () => {
    expect(() => PizzaSchema.parse({ type: "pepperoni" })).toThrow();
  });

  test("AmountSchema throws for a string", () => {
    expect(() => AmountSchema.parse("100")).toThrow();
  });

  test("OrderIdSchema accepts 0", () => {
    expect(OrderIdSchema.parse(0)).toBe(0);
  });
});
