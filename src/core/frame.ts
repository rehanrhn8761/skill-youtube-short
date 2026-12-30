export type Frame = number;

export function assertFrame(frame: Frame): void {
  if (!Number.isInteger(frame) || frame < 0) {
    throw new RangeError("frame must be a non-negative integer");
  }
}

export function frameToSeconds(frame: Frame, fps: number): number {
  assertFrame(frame);
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new RangeError("fps must be a positive finite number");
  }
  return frame / fps;
}

export function clamp(value: number, min: number, max: number): number {
  if (![value, min, max].every(Number.isFinite) || min > max) {
    throw new RangeError("clamp expects finite values and min <= max");
  }
  return Math.min(max, Math.max(min, value));
}
