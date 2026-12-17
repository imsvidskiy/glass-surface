import { afterEach, expect, mock, test } from "bun:test";
import { createDisplacementMapper } from "../../src/displacement/displacement-map";
import { defaultOptions } from "../../src/options";
import { stubGlobals } from "../globals";

const SIZE = {
  height: 2,
  width: 5,
};

const RECTANGLE = {
  field: null,
  radius: -5,
  size: SIZE,
};

let restore: () => void;

function setup() {
  const data = new Uint8ClampedArray(SIZE.width * SIZE.height * 4);

  const context = {
    beginPath: mock(),

    createImageData: () => ({
      data,
    }),

    createLinearGradient: () => ({
      addColorStop: mock(),
    }),

    fill: mock(),
    fillRect: mock(),
    putImageData: mock(),
    roundRect: mock(),
    scale: mock(),
    translate: mock(),
  };

  restore = stubGlobals({
    document: {
      createElement: () => ({
        getContext: () => context,
      }),
    },
  });

  return {
    context,
    data,
    drawMap: createDisplacementMapper(),
  };
}

afterEach(() => {
  restore();
});

test("rectangle maps clamp the inset and radii before calling roundRect", () => {
  const { context, drawMap } = setup();

  const options = {
    ...defaultOptions,
    borderWidth: 2,
  };

  drawMap(options, RECTANGLE);

  expect(context.roundRect).toHaveBeenLastCalledWith(0, 0, 3, 0, 0);
});

test("rectangle maps keep the corners of a pill circular", () => {
  const { context, drawMap } = setup();

  const pill = {
    ...RECTANGLE,
    radius: 9999,
  };

  drawMap(defaultOptions, pill);

  expect(context.roundRect).toHaveBeenNthCalledWith(1, 0, 0, SIZE.width, SIZE.height, SIZE.height / 2);
});

test("the mapper reuses only the latest map across shape and rectangle changes", () => {
  const { context, data, drawMap } = setup();

  const shape = {
    ...RECTANGLE,

    field: {
      box: {
        ...SIZE,
        x: 0,
        y: 0,
      },

      cellsPerPixel: 1,
      columns: SIZE.width,
      depth: new Float32Array([-2, -1, 1, -1, -2, -2, -1, 1, -1, -2]),
      rows: SIZE.height,
    },
  };

  const options = {
    ...defaultOptions,
    blur: 0,
  };

  const rectangle = drawMap(options, RECTANGLE);

  expect(drawMap(options, RECTANGLE)).toBe(rectangle);

  const map = drawMap(options, shape);

  expect(map).not.toBe(rectangle);
  expect(drawMap(options, shape)).toBe(map);
  expect(context.putImageData).toHaveBeenCalledTimes(1);
  expect(data[0]).toBeGreaterThan(data[16]);
  expect(data[3]).toBe(255);
  expect(drawMap(options, RECTANGLE)).not.toBe(rectangle);
});
