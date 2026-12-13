import { expect, test } from "bun:test";
import { transformSquaredDistances, UNREACHED } from "../../src/lib/distance-transform";

const COLUMNS = 8;
const ROWS = 6;

const SEEDS = [
  {
    column: 1,
    row: 1,
  },

  {
    column: 6,
    row: 4,
  },

  {
    column: 3,
    row: 5,
  },
];

function measureNearestSeed(column: number, row: number): number {
  const distances = SEEDS.map((seed) => (seed.column - column) ** 2 + (seed.row - row) ** 2);

  return Math.min(...distances);
}

test("transformSquaredDistances measures the squared distance to the nearest seed", () => {
  const grid = new Float32Array(COLUMNS * ROWS).fill(UNREACHED);

  for (const seed of SEEDS) {
    grid[seed.row * COLUMNS + seed.column] = 0;
  }

  transformSquaredDistances(grid, COLUMNS, ROWS);

  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      expect(grid[row * COLUMNS + column]).toBe(measureNearestSeed(column, row));
    }
  }
});

test("transformSquaredDistances preserves fractional costs in a single column", () => {
  const grid = new Float32Array([0.25, UNREACHED, UNREACHED, UNREACHED, 0.125]);

  transformSquaredDistances(grid, 1, 5);

  expect(Array.from(grid)).toEqual([0.25, 1.25, 4.125, 1.125, 0.125]);
});
