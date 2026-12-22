import { scaleSize, type Size } from "../lib/geometry";
import { clamp } from "../lib/math";
import { type DepthField, MINIMUM_CELLS } from "./depth-field";

type RoundedRectangle = Size & {
  cellsPerPixel: number;
  cornerRadius: number;
};

function measureInset(cell: number, cells: number, length: number): number {
  return ((Math.min(cell, cells - 1 - cell) + 0.5) * length) / cells;
}

function measureDepth(insetX: number, insetY: number, cornerRadius: number): number {
  const cornerX = cornerRadius - insetX;
  const cornerY = cornerRadius - insetY;

  if (Math.min(cornerX, cornerY) <= 0) {
    return Math.min(insetX, insetY);
  }

  return cornerRadius - Math.sqrt(cornerX * cornerX + cornerY * cornerY);
}

export function measureRectangle({ cellsPerPixel, cornerRadius, ...size }: RoundedRectangle): DepthField {
  const inradius = Math.min(size.width, size.height) / 2;
  const radius = clamp(cornerRadius, 0, inradius);

  const grid = scaleSize(size, cellsPerPixel, MINIMUM_CELLS);

  const depth = new Float32Array(grid.width * grid.height);

  for (let row = 0; row < grid.height; row += 1) {
    const insetY = measureInset(row, grid.height, size.height);

    for (let column = 0; column < grid.width; column += 1) {
      const insetX = measureInset(column, grid.width, size.width);

      depth[row * grid.width + column] = measureDepth(insetX, insetY, radius);
    }
  }

  return {
    cellsPerPixel,
    depth,
    grid,
    inradius,
  };
}
