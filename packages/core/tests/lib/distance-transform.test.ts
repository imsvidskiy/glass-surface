import { expect, test } from "bun:test";
import { transformSquaredDistances, UNREACHED } from "../../src/lib/distance-transform";

const GRID = {
  height: 6,
  width: 8,
};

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
  const squares = new Float32Array(GRID.width * GRID.height).fill(UNREACHED);

  for (const seed of SEEDS) {
    squares[seed.row * GRID.width + seed.column] = 0;
  }

  transformSquaredDistances(squares, GRID);

  for (let row = 0; row < GRID.height; row += 1) {
    for (let column = 0; column < GRID.width; column += 1) {
      expect(squares[row * GRID.width + column]).toBe(measureNearestSeed(column, row));
    }
  }
});

test("transformSquaredDistances preserves fractional costs in a single column", () => {
  const squares = new Float32Array([0.25, UNREACHED, UNREACHED, UNREACHED, 0.125]);

  transformSquaredDistances(squares, {
    height: 5,
    width: 1,
  });

  expect(Array.from(squares)).toEqual([0.25, 1.25, 4.125, 1.125, 0.125]);
});
