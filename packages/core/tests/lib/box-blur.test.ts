import { expect, test } from "bun:test";
import { blurGrid } from "../../src/lib/box-blur";

const GRID = {
  height: 7,
  width: 9,
};

const CELLS = GRID.width * GRID.height;

test("blurGrid leaves a flat grid flat", () => {
  const values = new Float32Array(CELLS).fill(3);

  blurGrid(values, GRID, 2);

  for (const value of values) {
    expect(value).toBeCloseTo(3, 5);
  }
});

test("blurGrid spreads a peak evenly around its cell", () => {
  const values = new Float32Array(CELLS);
  const center = 3 * GRID.width + 4;

  values[center] = 1;

  blurGrid(values, GRID, 1);

  expect(values[center]).toBeLessThan(1);
  expect(values[center]).toBeGreaterThan(values[center - 1]);
  expect(values[center - 1]).toBeCloseTo(values[center + 1], 6);
  expect(values[center - GRID.width]).toBeCloseTo(values[center + GRID.width], 6);
  expect(values[center - 1]).toBeCloseTo(values[center - GRID.width], 6);
});

test("blurGrid keeps an even slope up to the edges", () => {
  const slope = Float32Array.from(
    {
      length: GRID.width,
    },

    (_, column) => column * 2,
  );

  const values = slope.slice();

  blurGrid(
    values,

    {
      height: 1,
      width: GRID.width,
    },

    3,
  );

  for (const [column, value] of values.entries()) {
    expect(value).toBeCloseTo(slope[column], 4);
  }
});

test("blurGrid handles a window wider than the grid", () => {
  const values = new Float32Array([0, 1]);

  blurGrid(
    values,

    {
      height: 1,
      width: 2,
    },

    2,
  );

  expect(values[0] + values[1]).toBeCloseTo(1, 6);
  expect(values[1]).toBeGreaterThan(values[0]);
});

test("blurGrid leaves the grid alone without a radius", () => {
  const values = new Float32Array([0, 1, 5]);

  blurGrid(
    values,

    {
      height: 1,
      width: 3,
    },

    0,
  );

  expect([...values]).toEqual([0, 1, 5]);
});
