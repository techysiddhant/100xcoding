import { expect, test } from "vitest";
import { createThrottle } from "./throttle";

test("allows max calls per key, then again once the window has passed", () => {
  const allow = createThrottle({ max: 2, windowMs: 1000 });
  expect([allow("a", 0), allow("a", 10), allow("a", 20)]).toEqual([true, true, false]);
  expect(allow("b", 20)).toBe(true);
  expect(allow("a", 999)).toBe(false);
  expect(allow("a", 1000)).toBe(true);
});
