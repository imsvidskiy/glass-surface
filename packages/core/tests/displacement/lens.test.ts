import { expect, test } from "bun:test";
import { getLensBend } from "../../src/displacement/lens";

const EDGE_WIDTH = 20;

test("getLensBend is strongest at the border and flat past the edge", () => {
  expect(getLensBend(0, EDGE_WIDTH)).toBeCloseTo(1, 5);
  expect(getLensBend(-4, EDGE_WIDTH)).toBeCloseTo(1, 5);
  expect(getLensBend(EDGE_WIDTH, EDGE_WIDTH)).toBe(0);
  expect(getLensBend(EDGE_WIDTH * 2, EDGE_WIDTH)).toBe(0);
});

test("getLensBend follows the refraction of a convex squircle", () => {
  expect(getLensBend(2, EDGE_WIDTH)).toBeCloseTo(0.395, 2);
  expect(getLensBend(10, EDGE_WIDTH)).toBeCloseTo(0.039, 2);
});

test("getLensBend stays flat without an edge", () => {
  expect(getLensBend(0, 0)).toBe(0);
  expect(getLensBend(1, 0)).toBe(0);
});
