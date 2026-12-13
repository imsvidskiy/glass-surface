import type { Size } from "../lib/geometry";
import { clamp } from "../lib/math";
import { memoizeLatest } from "../lib/memoize";
import type { BlendMode, GlassSurfaceOptions } from "../options";
import type { ShapeField } from "../shape/shape-field";
import { createRectangleMap } from "./rectangle-map";
import { createShapeMap } from "./shape-map";

type MapInput = Pick<GlassSurfaceOptions, "blur" | "brightness" | "opacity"> & {
  edgeWidth: number;
  texelsPerPixel: number;
};

export type RectangleMapInput = MapInput &
  Size & {
    borderRadius: number;
    mixBlendMode: BlendMode;
  };

export type ShapeMapInput = MapInput & {
  field: ShapeField;
};

export type MapLayout = {
  field: ShapeField | null;
  radius: number;
  size: Size;
};

export type DisplacementMapper = (options: GlassSurfaceOptions, layout: MapLayout) => HTMLCanvasElement;

const TEXEL_BUDGET = 250_000;

function getTexelsPerPixel({ height, width }: Size): number {
  return Math.min(1, Math.sqrt(TEXEL_BUDGET / (width * height)));
}

function renderMap(input: RectangleMapInput | ShapeMapInput): HTMLCanvasElement {
  if ("field" in input) {
    return createShapeMap(input);
  }

  return createRectangleMap(input);
}

export function createDisplacementMapper(): DisplacementMapper {
  const drawLatest = memoizeLatest(renderMap);

  function drawMap(options: GlassSurfaceOptions, { field, radius, size }: MapLayout): HTMLCanvasElement {
    const input: MapInput = {
      blur: options.blur,
      brightness: options.brightness,
      edgeWidth: Math.min(size.width, size.height) * clamp(options.borderWidth, 0, 1) * 0.5,
      opacity: options.opacity,
      texelsPerPixel: getTexelsPerPixel(size),
    };

    if (field === null) {
      return drawLatest({
        ...input,
        borderRadius: Math.max(0, radius),
        height: size.height,
        mixBlendMode: options.mixBlendMode,
        width: size.width,
      });
    }

    return drawLatest({
      ...input,
      field,
    });
  }

  return drawMap;
}
