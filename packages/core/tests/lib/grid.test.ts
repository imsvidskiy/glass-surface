import { expect, test } from "bun:test";
import { getColumns, getRows } from "../../src/lib/grid";

const GRID = {
  height: 2,
  width: 3,
};

test("getRows walks the cells of each row side by side", () => {
  expect(getRows(GRID)).toEqual([
    {
      length: 3,
      offset: 0,
      stride: 1,
    },

    {
      length: 3,
      offset: 3,
      stride: 1,
    },
  ]);
});

test("getColumns walks the cells of each column a row apart", () => {
  expect(getColumns(GRID)).toEqual([
    {
      length: 2,
      offset: 0,
      stride: 3,
    },

    {
      length: 2,
      offset: 1,
      stride: 3,
    },

    {
      length: 2,
      offset: 2,
      stride: 3,
    },
  ]);
});
