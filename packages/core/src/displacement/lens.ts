import { clamp } from "../lib/math";

const REFRACTIVE_INDEX = 1.5;
const PROFILE_SAMPLES = 1024;

function bendAtSlope(slope: number): number {
  const incidence = Math.atan(slope);
  const refraction = Math.asin(Math.sin(incidence) / REFRACTIVE_INDEX);

  return Math.tan(incidence - refraction);
}

function bendAtPosition(position: number): number {
  const inset = 1 - position;

  return bendAtSlope(inset ** 3 / (1 - inset ** 4) ** 0.75) / bendAtSlope(Infinity);
}

const PROFILE = Float32Array.from(
  {
    length: PROFILE_SAMPLES + 1,
  },

  (_, sample) => bendAtPosition(sample / PROFILE_SAMPLES),
);

export function getLensBend(depth: number, edgeWidth: number): number {
  if (depth >= edgeWidth) {
    return 0;
  }

  return PROFILE[Math.round(clamp(depth / edgeWidth, 0, 1) * PROFILE_SAMPLES)];
}
