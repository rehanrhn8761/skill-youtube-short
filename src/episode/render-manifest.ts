import {
  compileEpisodeCamera,
  evaluateEpisodeCamera,
} from "./camera-adapter.ts";
import type { Vec3 } from "../camera/easing.ts";

interface SourceEnvironmentObject {
  id: string;
  kind: string;
  position: Vec3;
  size: Vec3;
  material: string;
  layer?: "foreground" | "midground" | "background";
}

interface EpisodeRenderSource {
  schemaVersion: string;
  episodeId: string;
  seed: string;
  fps: number;
  width: number;
  height: number;
  durationMs: number;
  environmentObjects: readonly SourceEnvironmentObject[];
}

export interface EpisodeRenderCameraFrame {
  frame: number;
  timeMs: number;
  shotId: string;
  position: Vec3;
  lookAt: Vec3;
  fovDeg: number;
  rollDeg: number;
}

export interface EpisodeRenderManifest {
  schemaVersion: "1.0.0";
  episodeId: string;
  seed: string;
  fps: number;
  width: number;
  height: number;
  durationMs: number;
  frameCount: number;
  environmentObjects: readonly SourceEnvironmentObject[];
  cameraFrames: readonly EpisodeRenderCameraFrame[];
}

function copyVector(value: Vec3): Vec3 {
  return Object.freeze([value[0], value[1], value[2]]) as Vec3;
}

/**
 * Converts validated episode data into the frame-sampled input consumed by Blender.
 * Camera evaluation remains in the TypeScript adapter; Blender receives resolved poses.
 */
export function compileEpisodeRenderManifest(
  episode: unknown,
): EpisodeRenderManifest {
  const timeline = compileEpisodeCamera(episode);
  const source = episode as EpisodeRenderSource;
  const frameCount = Math.ceil((source.durationMs * source.fps) / 1000);

  const cameraFrames = Array.from({ length: frameCount }, (_, frame) => {
    const pose = evaluateEpisodeCamera(timeline, frame);
    return Object.freeze({
      frame,
      timeMs: (frame * 1000) / source.fps,
      shotId: pose.shotId,
      position: copyVector(pose.position),
      lookAt: copyVector(pose.lookAt),
      fovDeg: pose.fov,
      rollDeg: pose.roll,
    });
  });

  const environmentObjects = source.environmentObjects.map((item) =>
    Object.freeze({
      id: item.id,
      kind: item.kind,
      position: copyVector(item.position),
      size: copyVector(item.size),
      material: item.material,
      ...(item.layer === undefined ? {} : { layer: item.layer }),
    }),
  );

  return Object.freeze({
    schemaVersion: "1.0.0",
    episodeId: source.episodeId,
    seed: source.seed,
    fps: source.fps,
    width: source.width,
    height: source.height,
    durationMs: source.durationMs,
    frameCount,
    environmentObjects: Object.freeze(environmentObjects),
    cameraFrames: Object.freeze(cameraFrames),
  });
}
