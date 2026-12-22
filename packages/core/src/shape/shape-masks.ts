import { renderPixels } from "../lib/canvas";
import { approximateCumulativeNormal } from "../lib/math";
import type { DepthField } from "./depth-field";

function renderEdgeMask({ depth, grid }: DepthField, readFalloff: (depth: number) => number): string {
  const mask = renderPixels(grid, (pixels) => {
    pixels.fill(255);

    for (let index = 0; index < depth.length; index += 1) {
      pixels[index * 4 + 3] = 255 * (1 - readFalloff(depth[index]));
    }
  });

  return mask.toDataURL();
}

export function createLineMask(field: DepthField): string {
  return renderEdgeMask(field, (depth) => approximateCumulativeNormal(depth - 1));
}

export function createGlowMask(field: DepthField): string {
  return renderEdgeMask(field, (depth) => approximateCumulativeNormal((depth - 4) / 5));
}
