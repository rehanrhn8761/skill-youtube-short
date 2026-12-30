import type { CameraPose } from "../camera/camera.ts";
import {
  interpolateNumber,
  interpolateVec3,
  type Vec3,
} from "../camera/easing.ts";
import { validateEpisode } from "./validate.ts";

interface EpisodeCameraKeyframe {
  offsetMs: number;
  position: Vec3;
  lookAt: Vec3;
  fovDeg: number;
  rollDeg: number;
}

interface EpisodeCameraShot {
  id: string;
  startMs: number;
  durationMs: number;
  camera: readonly EpisodeCameraKeyframe[];
}

interface EpisodeCameraSource {
  fps: number;
  durationMs: number;
  shots: readonly EpisodeCameraShot[];
}

export interface EpisodeCameraTimeline {
  readonly fps: number;
  readonly durationMs: number;
  readonly shots: readonly EpisodeCameraShot[];
}

function freezeVector(value: Vec3): Vec3 {
  return Object.freeze([value[0], value[1], value[2]]) as Vec3;
}

function copyShot(shot: EpisodeCameraShot): EpisodeCameraShot {
  const camera = shot.camera.map((keyframe) =>
    Object.freeze({
      offsetMs: keyframe.offsetMs,
      position: freezeVector(keyframe.position),
      lookAt: freezeVector(keyframe.lookAt),
      fovDeg: keyframe.fovDeg,
      rollDeg: keyframe.rollDeg,
    }),
  );

  return Object.freeze({
    id: shot.id,
    startMs: shot.startMs,
    durationMs: shot.durationMs,
    camera: Object.freeze(camera),
  });
}

/**
 * Validates an episode and snapshots its camera data for repeated frame evaluation.
 * Episode and keyframe timestamps stay in milliseconds; no per-keyframe frame rounding occurs.
 */
export function compileEpisodeCamera(episode: unknown): EpisodeCameraTimeline {
  const validation = validateEpisode(episode);
  if (!validation.valid) {
    const details = validation.issues
      .map((issue) => issue.path + ": " + issue.message)
      .join("; ");
    throw new TypeError("Cannot compile camera timeline from invalid episode: " + details);
  }

  const source = episode as EpisodeCameraSource;
  const shots = source.shots.map(copyShot);

  return Object.freeze({
    fps: source.fps,
    durationMs: source.durationMs,
    shots: Object.freeze(shots),
  });
}

function poseFromKeyframe(
  keyframe: EpisodeCameraKeyframe,
  shotId: string,
): CameraPose {
  return {
    position: keyframe.position,
    lookAt: keyframe.lookAt,
    fov: keyframe.fovDeg,
    roll: keyframe.rollDeg,
    shotId,
  };
}

function interpolateKeyframes(
  left: EpisodeCameraKeyframe,
  right: EpisodeCameraKeyframe,
  localTimeMs: number,
  shotId: string,
): CameraPose {
  const progress =
    (localTimeMs - left.offsetMs) / (right.offsetMs - left.offsetMs);

  return {
    position: interpolateVec3(left.position, right.position, progress),
    lookAt: interpolateVec3(left.lookAt, right.lookAt, progress),
    fov: interpolateNumber(left.fovDeg, right.fovDeg, progress),
    roll: interpolateNumber(left.rollDeg, right.rollDeg, progress),
    shotId,
  };
}

/**
 * Evaluates a pose from an absolute, zero-based output frame.
 * A frame is sampled at frame * 1000 / fps milliseconds.
 * Shot intervals are start-inclusive and end-exclusive.
 */
export function evaluateEpisodeCamera(
  timeline: EpisodeCameraTimeline,
  frame: number,
): CameraPose {
  if (!Number.isInteger(frame) || frame < 0) {
    throw new RangeError("frame must be a non-negative integer");
  }

  const timeMs = (frame * 1000) / timeline.fps;
  if (timeMs >= timeline.durationMs) {
    throw new RangeError("frame is outside the episode duration");
  }

  const shot = timeline.shots.find(
    (item) =>
      timeMs >= item.startMs &&
      timeMs < item.startMs + item.durationMs,
  );

  if (!shot) {
    throw new RangeError("no camera shot covers frame " + frame);
  }

  const localTimeMs = timeMs - shot.startMs;
  const keyframes = shot.camera;

  if (keyframes.length === 1 || localTimeMs <= keyframes[0].offsetMs) {
    return poseFromKeyframe(keyframes[0], shot.id);
  }

  for (let index = 1; index < keyframes.length; index += 1) {
    const right = keyframes[index];
    if (localTimeMs <= right.offsetMs) {
      return interpolateKeyframes(
        keyframes[index - 1],
        right,
        localTimeMs,
        shot.id,
      );
    }
  }

  return poseFromKeyframe(keyframes[keyframes.length - 1], shot.id);
}
