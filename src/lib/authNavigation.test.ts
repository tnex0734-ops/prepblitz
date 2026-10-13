import { describe, expect, it } from "vitest";
import { safeAuthDestination, rememberAuthDestination, takeAuthDestination } from "./authNavigation";

describe("authentication destinations", () => {
  it("preserves the requested tool after authentication", () => {
    rememberAuthDestination("/tools/flashcards?source=session");
    expect(takeAuthDestination("/")).toBe("/tools/flashcards?source=session");
    expect(takeAuthDestination("/")).toBe("/");
  });
  it("rejects external redirects", () => {
    for (const value of ["https://evil.test", "//evil.test", "/\\evil.test", "/ /evil.test"]) {
      expect(safeAuthDestination(value)).toBe("/");
    }
  });
  it("does not loop back into authentication", () => {
    expect(safeAuthDestination("/auth?returnUrl=/tools")).toBe("/");
    expect(safeAuthDestination("/reset-password")).toBe("/");
  });
});