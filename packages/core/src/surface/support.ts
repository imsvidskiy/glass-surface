import { isSoftwareRenderer, readGpuRenderer } from "../lib/gpu";

const UNSUPPORTED_BROWSERS = /Firefox|^(?!.*Chrome).*Safari/u;

let isGpuRendering: boolean | null = null;

function hasGpuRendering(): boolean {
  if (isGpuRendering === null) {
    isGpuRendering = !isSoftwareRenderer(readGpuRenderer());
  }

  return isGpuRendering;
}

export function canUseSvgBackdropFilter(): boolean {
  if (UNSUPPORTED_BROWSERS.test(navigator.userAgent)) {
    return false;
  }

  if (!globalThis.CSS?.supports("backdrop-filter", "url(#filter)")) {
    return false;
  }

  return hasGpuRendering();
}
