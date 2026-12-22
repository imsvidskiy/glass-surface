import { createCanvas, getContext2d } from "../lib/canvas";
import { transformSquaredDistances, UNREACHED } from "../lib/distance-transform";
import { type Rectangle, scaleSize, type Size } from "../lib/geometry";
import { fitObject, type ObjectFitStyle } from "../lib/object-fit";
import { type DepthField, MINIMUM_CELLS } from "./depth-field";

export type ShapeField = DepthField & {
  box: Rectangle;
};

const CONTAINED: ObjectFitStyle = {
  objectFit: "contain",
  objectPosition: "50%",
};

function fitImage(image: HTMLImageElement, size: Size): Rectangle {
  const bounds = {
    ...size,
    x: 0,
    y: 0,
  };

  const natural = {
    height: image.naturalHeight,
    width: image.naturalWidth,
  };

  return fitObject(bounds, natural, CONTAINED);
}

function readAlpha(image: HTMLImageElement, box: Rectangle, grid: Size, cellsPerPixel: number): Uint8ClampedArray {
  const canvas = createCanvas(grid);

  const context = getContext2d(canvas, {
    willReadFrequently: true,
  });

  context.drawImage(
    image,
    box.x * cellsPerPixel,
    box.y * cellsPerPixel,
    box.width * cellsPerPixel,
    box.height * cellsPerPixel,
  );

  return context.getImageData(0, 0, grid.width, grid.height).data;
}

export function measureShape(image: HTMLImageElement, size: Size, cellsPerPixel: number): ShapeField {
  const box = fitImage(image, size);

  const grid = scaleSize(size, cellsPerPixel, MINIMUM_CELLS);

  const pixels = readAlpha(image, box, grid, cellsPerPixel);

  const distanceOutside = new Float32Array(grid.width * grid.height);
  const depth = new Float32Array(grid.width * grid.height);

  for (let index = 0; index < depth.length; index += 1) {
    const edge = 0.5 - pixels[index * 4 + 3] / 255;

    distanceOutside[index] = edge >= 0.5 ? UNREACHED : Math.max(edge, 0) ** 2;

    depth[index] = edge <= -0.5 ? UNREACHED : Math.min(edge, 0) ** 2;
  }

  transformSquaredDistances(distanceOutside, grid);
  transformSquaredDistances(depth, grid);

  let inradius = 0;

  for (let index = 0; index < depth.length; index += 1) {
    depth[index] = (Math.sqrt(depth[index]) - Math.sqrt(distanceOutside[index])) / cellsPerPixel;

    inradius = Math.max(inradius, depth[index]);
  }

  return {
    box,
    cellsPerPixel,
    depth,
    grid,
    inradius,
  };
}
