import { it, expect, vi } from "vitest";
import * as Sentry from "@sentry/node";
import { reportError } from "../utils/reportError.js";

vi.mock("@sentry/node", () => ({
  setTag: vi.fn(),
  captureException: vi.fn(),
}));

it("tags the error and sends it to Sentry", () => {
  const error = new Error("test");

  reportError(error, "books");

  expect(Sentry.setTag).toHaveBeenCalledWith("feature", "books");
  expect(Sentry.captureException).toHaveBeenCalledWith(error);
});
