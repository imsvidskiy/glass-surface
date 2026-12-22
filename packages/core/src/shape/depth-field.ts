import type { Size } from "../lib/geometry";

export type DepthField = {
  cellsPerPixel: number;
  depth: Float32Array;
  grid: Size;
  inradius: number;
};

export const MINIMUM_CELLS = 2;
