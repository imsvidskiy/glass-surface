import { expect, test } from "bun:test";
import { measureRectangle } from "../../src/shape/rectangle-field";

const RECTANGLE = {
  cellsPerPixel: 1,
  cornerRadius: 0,
  height: 4,
  width: 6,
};

test("measureRectangle measures the distance to the nearest side", () => {
  const field = measureRectangle(RECTANGLE);

  expect(field.inradius).toBe(2);

  expect([...field.depth]).toEqual([
    0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.5, 1.5, 1.5, 1.5, 0.5, 0.5, 1.5, 1.5, 1.5, 1.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
    0.5,
  ]);
});

test("measureRectangle ignores a negative radius", () => {
  const field = measureRectangle({
    ...RECTANGLE,
    cornerRadius: -5,
  });

  expect(field).toEqual(measureRectangle(RECTANGLE));
});

test("measureRectangle keeps the corners of a pill circular", () => {
  const pill = {
    ...RECTANGLE,
    cornerRadius: 9999,
    height: 20,
    width: 60,
  };

  const { depth, grid } = measureRectangle(pill);

  expect(depth[0]).toBeCloseTo(10 - Math.hypot(9.5, 9.5), 5);
  expect(depth[10 * grid.width]).toBeCloseTo(10 - Math.hypot(9.5, 0.5), 5);
  expect(depth[10]).toBe(0.5);
});

test("measureRectangle keeps at least two cells per axis", () => {
  const field = measureRectangle({
    ...RECTANGLE,
    height: 1,
    width: 1,
  });

  expect(field.grid).toEqual({
    height: 2,
    width: 2,
  });
});
