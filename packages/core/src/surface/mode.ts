import type { GlassSurfaceOptions } from "../options";

type ModeInput = {
  hasWebglFailed: boolean;
  options: GlassSurfaceOptions;
  supportsSvg: () => boolean;
};

export type GlassMode = "fallback" | "svg" | "webgl";

function canUseWebgl({ hasWebglFailed, options }: ModeInput): boolean {
  if (options.backdrop === null) {
    return false;
  }

  if (options.renderer === "svg") {
    return false;
  }

  return !hasWebglFailed;
}

export function resolveMode(input: ModeInput): GlassMode {
  if (!input.options.refraction) {
    return "fallback";
  }

  if (!canUseWebgl(input)) {
    return input.supportsSvg() ? "svg" : "fallback";
  }

  if (input.options.renderer === "webgl") {
    return "webgl";
  }

  return input.supportsSvg() ? "svg" : "webgl";
}

export function resolveRenderedMode(mode: GlassMode, displacementMap: string): GlassMode {
  if (mode !== "svg") {
    return mode;
  }

  if (displacementMap === "") {
    return "fallback";
  }

  return mode;
}
