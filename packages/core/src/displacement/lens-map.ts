import { blurGrid } from "../lib/box-blur";
import { renderPixels, resizeCanvas } from "../lib/canvas";
import { haveSameSize, scaleSize } from "../lib/geometry";
import type { DepthField } from "../shape/depth-field";
import { getLensBend } from "./lens";

type LensInput = {
  edgeWidth: number;
  field: DepthField;
  smoothing: number;
  texelsPerPixel: number;
};

function measureSlope(surface: Float32Array, index: number, stride: number, position: number, last: number): number {
  const before = Math.min(1, position);
  const after = Math.min(1, last - position);

  return (surface[index + after * stride] - surface[index - before * stride]) / (before + after);
}

function renderLens({ edgeWidth, field, smoothing }: LensInput): HTMLCanvasElement {
  const { cellsPerPixel, depth, grid } = field;

  const surface = depth.slice();

  blurGrid(surface, grid, Math.round(smoothing * cellsPerPixel));

  return renderPixels(grid, (pixels) => {
    for (let row = 0; row < grid.height; row += 1) {
      for (let column = 0; column < grid.width; column += 1) {
        const index = row * grid.width + column;

        const bend = getLensBend(depth[index], edgeWidth) * cellsPerPixel;

        const slopeX = measureSlope(surface, index, 1, column, grid.width - 1);
        const slopeY = measureSlope(surface, index, grid.width, row, grid.height - 1);

        pixels[index * 4] = 127.5 * (1 + slopeX * bend);
        pixels[index * 4 + 1] = 127.5 * (1 + slopeY * bend);
        pixels[index * 4 + 2] = 127.5;
        pixels[index * 4 + 3] = 255;
      }
    }
  });
}

export function createLensMap(input: LensInput): HTMLCanvasElement {
  const map = renderLens(input);

  const reduction = input.texelsPerPixel / input.field.cellsPerPixel;

  if (reduction >= 1) {
    return map;
  }

  const size = scaleSize(map, reduction);

  if (haveSameSize(size, map)) {
    return map;
  }

  return resizeCanvas(map, size);
}
