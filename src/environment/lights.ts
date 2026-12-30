import type { WorldConfig } from "./world.ts";

export interface Direction3 {
  x: number;
  y: number;
  z: number;
}

export interface LightRig {
  keyColor: string;
  sunDiscColor: string;
  sunDirection: Direction3;
  ambientIntensity: number;
  keyIntensity: number;
}

export function createLightRig(world: WorldConfig): LightRig {
  const azimuth = (world.palette.sunAzimuthDeg * Math.PI) / 180;
  const elevation = (world.palette.sunElevationDeg * Math.PI) / 180;
  const horizontal = Math.cos(elevation);

  return {
    keyColor: world.palette.keyLight,
    sunDiscColor: world.palette.sunDisc,
    sunDirection: {
      x: Math.sin(azimuth) * horizontal,
      y: Math.sin(elevation),
      z: Math.cos(azimuth) * horizontal,
    },
    ambientIntensity: 0.35,
    keyIntensity: world.timeOfDay === "day" ? 1.0 : 0.8,
  };
}
