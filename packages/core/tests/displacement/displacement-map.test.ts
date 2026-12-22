import { afterEach, expect, mock, test } from "bun:test";
import { createDisplacementMapper } from "../../src/displacement/displacement-map";
import { defaultOptions } from "../../src/options";
import { stubGlobals } from "../globals";

const NEUTRAL = 128;

const SIZE = {
  height: 40,
  width: 60,
};

const RECTANGLE = {
  field: null,
  radius: 10,
  size: SIZE,
};

let restore: () => void;

function setup() {
  const image = {
    data: new Uint8ClampedArray(SIZE.width * SIZE.height * 4),
  };

  const context = {
    createImageData: () => image,
    putImageData: mock(),
  };

  restore = stubGlobals({
    document: {
      createElement: () => ({
        getContext: () => context,
      }),
    },
  });

  function readShift(column: number, row: number): [x: number, y: number] {
    const index = (row * SIZE.width + column) * 4;

    return [image.data[index] - NEUTRAL, image.data[index + 1] - NEUTRAL];
  }

  return {
    context,
    mapper: createDisplacementMapper(),
    readShift,
  };
}

afterEach(() => {
  restore();
});

test("the lens bends every edge toward the middle by the same amount", () => {
  const { mapper, readShift } = setup();

  mapper.draw(defaultOptions, RECTANGLE);

  const [left, leftDrift] = readShift(0, 20);
  const [right] = readShift(59, 20);
  const [topDrift, top] = readShift(30, 0);
  const [, bottom] = readShift(30, 39);

  expect(left).toBeGreaterThan(60);
  expect(Math.abs(left + right)).toBeLessThanOrEqual(1);
  expect(top).toBe(left);
  expect(Math.abs(top + bottom)).toBeLessThanOrEqual(1);
  expect(Math.abs(leftDrift)).toBeLessThanOrEqual(1);
  expect(Math.abs(topDrift)).toBeLessThanOrEqual(1);
});

test("the middle of the lens keeps the background in place", () => {
  const { mapper, readShift } = setup();

  mapper.draw(defaultOptions, RECTANGLE);

  expect(readShift(30, 20)).toEqual([0, 0]);
  expect(readShift(12, 20)).toEqual([0, 0]);
});

test("a surface without an edge has a flat map", () => {
  const { mapper, readShift } = setup();

  const options = {
    ...defaultOptions,
    edgeWidth: 0,
  };

  mapper.draw(options, RECTANGLE);

  expect(readShift(0, 20)).toEqual([0, 0]);
  expect(readShift(30, 0)).toEqual([0, 0]);
});

test("the mapper reuses only the latest map across shape and rectangle changes", () => {
  const { context, mapper } = setup();

  const shape = {
    ...RECTANGLE,

    field: {
      cellsPerPixel: 1,
      depth: new Float32Array(SIZE.width * SIZE.height).fill(1),
      grid: SIZE,
      inradius: 1,
    },
  };

  const rectangle = mapper.draw(defaultOptions, RECTANGLE);

  expect(mapper.draw(defaultOptions, RECTANGLE)).toBe(rectangle);

  const map = mapper.draw(defaultOptions, shape);

  expect(map).not.toBe(rectangle);
  expect(mapper.draw(defaultOptions, shape)).toBe(map);
  expect(context.putImageData).toHaveBeenCalledTimes(2);
  expect(mapper.draw(defaultOptions, RECTANGLE)).not.toBe(rectangle);
});

test("options outside the map keep the drawn map", () => {
  const { mapper } = setup();

  const map = mapper.draw(defaultOptions, RECTANGLE);

  const options = {
    ...defaultOptions,
    distortionScale: 20,
    highlight: 0,
  };

  expect(mapper.draw(options, RECTANGLE)).toBe(map);
});
