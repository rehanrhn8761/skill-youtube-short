import {
  compileEpisodeCamera,
  evaluateEpisodeCamera,
} from "./camera-adapter.ts";
import type { Vec3 } from "../camera/easing.ts";
import {
  resolveEnvironmentGeometry,
} from "../environment/build.ts";
import {
  DAY_GRADE,
  GOLDEN_HOUR_GRADE,
} from "../environment/grade.ts";
import { createLightRig } from "../environment/lights.ts";
import { MATERIALS, materialVariation } from "../environment/paint.ts";
import {
  hexToRgb,
  rgbToHex,
  skyGradientColor,
} from "../environment/shade.ts";
import {
  createWorldConfig,
  type TimeOfDay,
} from "../environment/world.ts";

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
  world?: { timeOfDay: TimeOfDay };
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

export interface EpisodeRenderMaterial {
  name: string;
  baseColor?: string;
  roughness: number;
}

export interface EpisodeRenderEnvironmentObject {
  id: string;
  kind: string;
  geometry: string;
  position: Vec3;
  size: Vec3;
  material: EpisodeRenderMaterial;
  layer?: "foreground" | "midground" | "background";
}

export interface EpisodeRenderWorld {
  timeOfDay: TimeOfDay;
  backgroundColor: string;
  keyColor: string;
  keyIntensity: number;
  ambientIntensity: number;
  sunDirection: Vec3;
  saturation: number;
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
  world: EpisodeRenderWorld;
  environmentObjects: readonly EpisodeRenderEnvironmentObject[];
  cameraFrames: readonly EpisodeRenderCameraFrame[];
}

function copyVector(value: Vec3): Vec3 {
  return Object.freeze([value[0], value[1], value[2]]) as Vec3;
}

function variedMaterialColor(baseColor: string, variation: number): string {
  const color = hexToRgb(baseColor);
  const scale = 1 + variation;
  return rgbToHex({
    r: color.r * scale,
    g: color.g * scale,
    b: color.b * scale,
  });
}

export function compileEpisodeRenderManifest(
  episode: unknown,
): EpisodeRenderManifest {
  const timeline = compileEpisodeCamera(episode);
  const source = episode as EpisodeRenderSource;
  const timeOfDay = source.world?.timeOfDay ?? "day";
  const worldConfig = createWorldConfig(source.episodeId, timeOfDay);
  const lightRig = createLightRig(worldConfig);
  const grade = timeOfDay === "day" ? DAY_GRADE : GOLDEN_HOUR_GRADE;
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

  const environmentObjects = source.environmentObjects.map((item) => {
    const materialSpec = MATERIALS[item.material];
    const variation = materialSpec
      ? materialVariation(materialSpec, worldConfig, source.seed + ":" + item.id, 0)
      : 0;
    const baseColor = materialSpec
      ? variedMaterialColor(materialSpec.baseColor, variation)
      : undefined;

    return Object.freeze({
      id: item.id,
      kind: item.kind,
      geometry: resolveEnvironmentGeometry(item.kind),
      position: copyVector(item.position),
      size: copyVector(item.size),
      material: Object.freeze({
        name: item.material,
        ...(baseColor === undefined ? {} : { baseColor }),
        roughness: materialSpec?.roughness ?? 0.82,
      }),
      ...(item.layer === undefined ? {} : { layer: item.layer }),
    });
  });

  const backgroundColor = skyGradientColor(
    worldConfig.palette.horizon,
    worldConfig.palette.sky,
    worldConfig.palette.sunElevationDeg,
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
    world: Object.freeze({
      timeOfDay,
      backgroundColor,
      keyColor: lightRig.keyColor,
      keyIntensity: lightRig.keyIntensity,
      ambientIntensity: lightRig.ambientIntensity,
      sunDirection: Object.freeze([
        lightRig.sunDirection.x,
        lightRig.sunDirection.y,
        lightRig.sunDirection.z,
      ]) as Vec3,
      saturation: grade.saturation,
    }),
    environmentObjects: Object.freeze(environmentObjects),
    cameraFrames: Object.freeze(cameraFrames),
  });
}
