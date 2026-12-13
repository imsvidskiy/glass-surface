import { blurGrid } from "../lib/box-blur";
import { renderPixels, resizeCanvas } from "../lib/canvas";
import { haveSameSize, scaleSize } from "../lib/geometry";
import { approximateCumulativeNormal, clamp } from "../lib/math";
import type { ShapeMapInput } from "./displacement-map";

const MINIMUM_SOFTNESS = 0.5;
const OUTSIDE_DEPTH_LIMIT = -6;

function renderShapeMap({ blur, brightness, edgeWidth, field, opacity }: ShapeMapInput): HTMLCanvasElement {
  const { cellsPerPixel, columns, depth, rows } = field;

  const softness = Math.max(blur, MINIMUM_SOFTNESS);
  const radius = Math.max(1, Math.round(Math.max(1.5, softness * 0.35) * cellsPerPixel));

  const reach = edgeWidth + softness * 2;

  const lift = brightness / 100 - 0.5;

  const surface = depth.map((value) => clamp(value, OUTSIDE_DEPTH_LIMIT, reach));

  blurGrid(surface, columns, rows, radius);

  return renderPixels(
    {
      height: rows,
      width: columns,
    },

    (pixels) => {
      for (let row = 0; row < rows; row += 1) {
        const start = row * columns;

        const above = Math.max(0, row - 1) * columns;
        const below = Math.min(rows - 1, row + 1) * columns;

        for (let column = 0; column < columns; column += 1) {
          const index = start + column;

          const slopeX = surface[start + Math.min(columns - 1, column + 1)] - surface[start + Math.max(0, column - 1)];
          const slopeY = surface[below + column] - surface[above + column];

          const flatness = opacity * approximateCumulativeNormal((depth[index] - edgeWidth) / softness);

          const bend = (1 - flatness) * cellsPerPixel * 0.25;
          const shift = flatness * lift;

          pixels[index * 4] = 255 * (0.5 + slopeX * bend + shift);
          pixels[index * 4 + 1] = 255 * (0.5 + slopeY * bend + shift);
          pixels[index * 4 + 2] = 255 * (0.5 + shift);
          pixels[index * 4 + 3] = 255;
        }
      }
    },
  );
}

export function createShapeMap(input: ShapeMapInput): HTMLCanvasElement {
  const { field, texelsPerPixel } = input;

  const map = renderShapeMap(input);

  const reduction = texelsPerPixel / field.cellsPerPixel;

  if (reduction >= 1) {
    return map;
  }

  const size = scaleSize(map, reduction);

  if (haveSameSize(size, map)) {
    return map;
  }

  return resizeCanvas(map, size);
}
