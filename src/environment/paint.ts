import type { WorldConfig } from "./world.ts";

export interface MaterialSpec {
  name: string;
  baseColor: string;
  variation: number;
  roughness: number;
  outline: boolean;
}

export const MATERIALS: Readonly<Record<string, MaterialSpec>> = {
  grass: { name: "grass", baseColor: "#6f9b58", variation: 0.08, roughness: 1, outline: false },
  cobblestone: { name: "cobblestone", baseColor: "#85827b", variation: 0.07, roughness: 1, outline: true },
  stone: { name: "stone", baseColor: "#99948a", variation: 0.06, roughness: 1, outline: true },
  deck: { name: "deck", baseColor: "#98704d", variation: 0.07, roughness: 1, outline: true },
  wood: { name: "wood", baseColor: "#805b3d", variation: 0.08, roughness: 1, outline: true },
  water: { name: "water", baseColor: "#548eae", variation: 0.035, roughness: 0.35, outline: false },
  roof: { name: "roof", baseColor: "#76504a", variation: 0.06, roughness: 1, outline: true },
  brick: { name: "brick", baseColor: "#a45f4e", variation: 0.06, roughness: 1, outline: true },
  facade: { name: "facade", baseColor: "#d0ad83", variation: 0.045, roughness: 1, outline: true },
  chain: { name: "chain", baseColor: "#65666a", variation: 0.025, roughness: 0.8, outline: true },
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededUnit(seed: string, index: number): number {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError("variation index must be a non-negative integer");
  }
  let value = (hashString(seed) + Math.imul(index + 1, 0x6d2b79f5)) >>> 0;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

export function materialVariation(
  material: MaterialSpec,
  world: WorldConfig,
  seed: string,
  index: number,
): number {
  const centered = seededUnit(world.id + ":" + seed, index) * 2 - 1;
  return centered * material.variation;
}
