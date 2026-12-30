import { clamp } from "../core/frame.ts";

export function smootherstep(progress: number): number {
  const t = clamp(progress, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function interpolateNumber(
  from: number,
  to: number,
  progress: number,
): number {
  if (![from, to, progress].every(Number.isFinite)) {
    throw new RangeError("interpolation values must be finite");
  }
  return from + (to - from) * smootherstep(progress);
}

export type Vec3 = readonly [number, number, number];

export function interpolateVec3(
  from: Vec3,
  to: Vec3,
  progress: number,
): Vec3 {
  const t = smootherstep(progress);
  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
  ];
}
