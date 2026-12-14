import { test, expect } from "vitest";
import { push } from "./history";
import { hit } from "../canvas/hitTest";
test("history cap and hit testing", () => {
  expect(push(Array(100).fill(0), 1)).toHaveLength(100);
  expect(hit(15, 20, 5)).toEqual([3, 4]);
});
