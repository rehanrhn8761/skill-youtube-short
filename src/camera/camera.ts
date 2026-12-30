import { clamp } from "../core/frame.ts";
import { interpolateNumber, interpolateVec3 } from "./easing.ts";
import type { CameraPath, Shot, Vec3 } from "../story/story.ts";

export interface CameraPose {
  position: Vec3;
  lookAt: Vec3;
  fov: number;
  roll: number;
  shotId: string;
}

function assertVec3(value: Vec3, label: string): void {
  if (
    value.length !== 3 ||
    !value.every(Number.isFinite)
  ) {
    throw new RangeError(label + " must contain three finite numbers");
  }
}

function assertCameraPath(camera: CameraPath, shotId: string): void {
  assertVec3(camera.positionFrom, shotId + ".positionFrom");
  assertVec3(camera.positionTo, shotId + ".positionTo");
  assertVec3(camera.lookAtFrom, shotId + ".lookAtFrom");
  assertVec3(camera.lookAtTo, shotId + ".lookAtTo");

  for (const [label, value] of [
    ["fovFrom", camera.fovFrom],
    ["fovTo", camera.fovTo],
    ["rollFrom", camera.rollFrom],
    ["rollTo", camera.rollTo],
  ] as const) {
    if (!Number.isFinite(value)) {
      throw new RangeError(shotId + "." + label + " must be finite");
    }
  }

  if (
    camera.fovFrom <= 0 || camera.fovFrom >= 180 ||
    camera.fovTo <= 0 || camera.fovTo >= 180
  ) {
    throw new RangeError(shotId + " FOV must be between 0 and 180 degrees");
  }

  if (
    !Number.isInteger(camera.glideFrames) ||
    camera.glideFrames < 0
  ) {
    throw new RangeError(shotId + " glideFrames must be a non-negative integer");
  }
}

export function validateShots(shots: readonly Shot[]): void {
  if (shots.length === 0) {
    throw new RangeError("story must contain at least one shot");
  }

  const ids = new Set<string>();
  let previousEnd = 0;

  for (const shot of shots) {
    if (!shot.id.trim() || ids.has(shot.id)) {
      throw new RangeError("shot ids must be non-empty and unique");
    }
    ids.add(shot.id);

    if (
      !Number.isInteger(shot.startFrame) || shot.startFrame < 0 ||
      !Number.isInteger(shot.durationFrames) || shot.durationFrames < 1
    ) {
      throw new RangeError(shot.id + " has an invalid frame range");
    }

    if (shot.startFrame < previousEnd) {
      throw new RangeError("shots must be ordered and cannot overlap");
    }
    previousEnd = shot.startFrame + shot.durationFrames;

    if (
      !Number.isInteger(shot.transition.durationFrames) ||
      shot.transition.durationFrames < 0
    ) {
      throw new RangeError(shot.id + " has an invalid transition duration");
    }

    if (shot.transition.kind === "cut" && shot.transition.durationFrames !== 0) {
      throw new RangeError("cut transitions must have zero duration");
    }

    assertCameraPath(shot.camera, shot.id);

    if (shot.camera.glideFrames > shot.durationFrames) {
      throw new RangeError(shot.id + " glide cannot exceed shot duration");
    }
  }
}

export function evaluateCamera(
  shots: readonly Shot[],
  frame: number,
): CameraPose {
  if (!Number.isInteger(frame) || frame < 0) {
    throw new RangeError("frame must be a non-negative integer");
  }

  validateShots(shots);
  const shot = shots.find(
    (item) =>
      frame >= item.startFrame &&
      frame < item.startFrame + item.durationFrames,
  );

  if (!shot) {
    throw new RangeError("no camera shot covers frame " + frame);
  }

  const localFrame = frame - shot.startFrame;
  const glideFrames = shot.camera.glideFrames;
  const progress = glideFrames === 0
    ? 1
    : clamp(localFrame / Math.max(1, glideFrames - 1), 0, 1);

  return {
    position: interpolateVec3(
      shot.camera.positionFrom,
      shot.camera.positionTo,
      progress,
    ),
    lookAt: interpolateVec3(
      shot.camera.lookAtFrom,
      shot.camera.lookAtTo,
      progress,
    ),
    fov: interpolateNumber(
      shot.camera.fovFrom,
      shot.camera.fovTo,
      progress,
    ),
    roll: interpolateNumber(
      shot.camera.rollFrom,
      shot.camera.rollTo,
      progress,
    ),
    shotId: shot.id,
  };
}
