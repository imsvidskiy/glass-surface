import type { Size } from "../lib/geometry";
import { clamp } from "../lib/math";
import { memoizeLatest } from "../lib/memoize";
import type { GlassSurfaceOptions } from "../options";
import type { DepthField } from "../shape/depth-field";
import { measureRectangle } from "../shape/rectangle-field";
import { createLensMap } from "./lens-map";

type MapSource = {
  canvas: HTMLCanvasElement;
};

export type MapLayout = {
  field: DepthField | null;
  radius: number;
  size: Size;
};

type DisplacementMapper = {
  draw: (options: GlassSurfaceOptions, layout: MapLayout) => HTMLCanvasElement;
  encode: (canvas: HTMLCanvasElement) => string;
};

const TEXEL_BUDGET = 250_000;

function getTexelsPerPixel({ height, width }: Size): number {
  return Math.min(1, Math.sqrt(TEXEL_BUDGET / (width * height)));
}

export function createDisplacementMapper(): DisplacementMapper {
  const measureLatest = memoizeLatest(measureRectangle);
  const drawLatest = memoizeLatest(createLensMap);
  const encodeLatest = memoizeLatest(({ canvas }: MapSource) => canvas.toDataURL());

  function resolveField({ field, radius, size }: MapLayout, texelsPerPixel: number): DepthField {
    if (field !== null) {
      return field;
    }

    return measureLatest({
      cellsPerPixel: texelsPerPixel,
      cornerRadius: radius,
      ...size,
    });
  }

  function draw({ edgeWidth, smoothing }: GlassSurfaceOptions, layout: MapLayout): HTMLCanvasElement {
    const texelsPerPixel = getTexelsPerPixel(layout.size);

    const field = resolveField(layout, texelsPerPixel);

    return drawLatest({
      edgeWidth: field.inradius * clamp(edgeWidth, 0, 1),
      field,
      smoothing: Math.max(0, smoothing),
      texelsPerPixel,
    });
  }

  function encode(canvas: HTMLCanvasElement): string {
    return encodeLatest({
      canvas,
    });
  }

  return {
    draw,
    encode,
  };
}
