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
  characterCues: readonly SourceCharacterCue[];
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

export interface EpisodeRenderCharacter {
  characterId: string;
  pose: string;
  expression: string;
  position: Vec3;
  yawDeg: number;
  scale: number;
}

export interface EpisodeRenderCharacterFrame {
  frame: number;
  timeMs: number;
  characters: readonly EpisodeRenderCharacter[];
}

interface SourceCharacterCue {
  atMs: number;
  characterId: string;
  pose: string;
  expression: string;
  position: Vec3;
  yawDeg?: number;
  scale?: number;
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
  characterFrames: readonly EpisodeRenderCharacterFrame[];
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

function compileCharacterFrames(
  cues: readonly SourceCharacterCue[],
  frameCount: number,
  fps: number,
): readonly EpisodeRenderCharacterFrame[] {
  const grouped = new Map<string, SourceCharacterCue[]>();
  for (const cue of cues) {
    const group = grouped.get(cue.characterId) ?? [];
    group.push(cue);
    grouped.set(cue.characterId, group);
  }

  const ordered = new Map<string, SourceCharacterCue[]>();
  for (const [characterId, group] of grouped) {
    ordered.set(characterId, [...group].sort((a, b) => a.atMs - b.atMs));
  }

  return Object.freeze(Array.from({ length: frameCount }, (_, frame) => {
    const timeMs = (frame * 1000) / fps;
    const characters: EpisodeRenderCharacter[] = [];

    for (const [characterId, cuesForCharacter] of ordered) {
      let currentIndex = -1;
      for (let index = 0; index < cuesForCharacter.length; index++) {
        if (cuesForCharacter[index].atMs <= timeMs) currentIndex = index;
        else break;
      }
      if (currentIndex < 0) continue;

      const current = cuesForCharacter[currentIndex];
      const next = cuesForCharacter[currentIndex + 1];
      let position = current.position;
      let yawDeg = current.yawDeg ?? 0;
      let scale = current.scale ?? 1;

      if (next && next.atMs > current.atMs) {
        const amount = Math.max(0, Math.min(1, (timeMs - current.atMs) / (next.atMs - current.atMs)));
        position = [
          current.position[0] + (next.position[0] - current.position[0]) * amount,
          current.position[1] + (next.position[1] - current.position[1]) * amount,
          current.position[2] + (next.position[2] - current.position[2]) * amount,
        ];
        yawDeg += ((next.yawDeg ?? 0) - yawDeg) * amount;
        scale += ((next.scale ?? 1) - scale) * amount;
      }

      characters.push(Object.freeze({
        characterId,
        pose: current.pose,
        expression: current.expression,
        position: copyVector(position as Vec3),
        yawDeg,
        scale,
      }));
    }

    return Object.freeze({
      frame,
      timeMs,
      characters: Object.freeze(characters),
    });
  }));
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
    characterFrames: compileCharacterFrames(
      source.characterCues ?? [],
      frameCount,
      source.fps,
    ),
  });
}
