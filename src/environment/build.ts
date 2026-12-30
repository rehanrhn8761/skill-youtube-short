export type EnvironmentObjectKind =
  | "building"
  | "cobblestone-road"
  | "barrel"
  | "crate"
  | "wagon"
  | "trough"
  | "hitching-rail"
  | "water-tower"
  | "lamp"
  | "well"
  | "telegraph-pole"
  | "fence"
  | "wooden-deck"
  | "grass"
  | "stone-wall"
  | "brick-facade"
  | "roof"
  | "wooden-structure"
  | "water";

export interface EnvironmentObject {
  id: string;
  kind: EnvironmentObjectKind;
  position: readonly [number, number, number];
  size: readonly [number, number, number];
  material: string;
  visibleFromCamera: boolean;
}

export interface EnvironmentBrief {
  requiredObjects: readonly EnvironmentObjectKind[];
  seed: string;
}

export interface EnvironmentLayout {
  objects: readonly EnvironmentObject[];
}

const DEFAULT_SIZE: Readonly<Record<EnvironmentObjectKind, readonly [number, number, number]>> = {
  building: [6, 7, 5],
  "cobblestone-road": [12, 0.12, 30],
  barrel: [0.8, 1.1, 0.8],
  crate: [0.9, 0.9, 0.9],
  wagon: [2.2, 1.8, 1.4],
  trough: [1.8, 0.7, 0.7],
  "hitching-rail": [3, 1.2, 0.2],
  "water-tower": [3, 7, 3],
  lamp: [0.25, 3.2, 0.25],
  well: [1.8, 1.2, 1.8],
  "telegraph-pole": [0.25, 6, 0.25],
  fence: [3, 1.2, 0.15],
  "wooden-deck": [4, 0.2, 3],
  grass: [4, 0.08, 4],
  "stone-wall": [4, 1.5, 0.5],
  "brick-facade": [5, 7, 0.35],
  roof: [6, 1.8, 5],
  "wooden-structure": [3, 2.5, 2],
  water: [8, 0.05, 8],
};

const DEFAULT_POSITION: Readonly<Record<EnvironmentObjectKind, readonly [number, number, number]>> = {
  building: [-5, 3.5, -8],
  "cobblestone-road": [0, 0, 0],
  barrel: [-1.2, 0.55, 2],
  crate: [1.1, 0.45, 2.2],
  wagon: [3, 0.9, 3],
  trough: [-3, 0.35, 3],
  "hitching-rail": [-2.5, 0.6, -1],
  "water-tower": [7, 3.5, -12],
  lamp: [-4, 1.6, -2],
  well: [4, 0.6, 1],
  "telegraph-pole": [8, 3, -8],
  fence: [6, 0.6, 4],
  "wooden-deck": [0, 0.1, -8],
  grass: [-5, 0.04, 5],
  "stone-wall": [-8, 0.75, -5],
  "brick-facade": [5, 3.5, -9],
  roof: [5, 7.4, -9],
  "wooden-structure": [8, 1.25, 5],
  water: [0, 0.025, -15],
};

const MATERIAL_FOR: Readonly<Record<EnvironmentObjectKind, string>> = {
  building: "facade",
  "cobblestone-road": "cobblestone",
  barrel: "wood",
  crate: "wood",
  wagon: "wood",
  trough: "wood",
  "hitching-rail": "wood",
  "water-tower": "wood",
  lamp: "chain",
  well: "stone",
  "telegraph-pole": "wood",
  fence: "wood",
  "wooden-deck": "deck",
  grass: "grass",
  "stone-wall": "stone",
  "brick-facade": "brick",
  roof: "roof",
  "wooden-structure": "wood",
  water: "water",
};

export function buildEnvironment(brief: EnvironmentBrief): EnvironmentLayout {
  if (!brief.seed.trim()) {
    throw new RangeError("environment seed must not be empty");
  }

  const uniqueKinds = [...new Set(brief.requiredObjects)];
  if (uniqueKinds.length !== brief.requiredObjects.length) {
    throw new RangeError("required environment objects must be unique");
  }

  return {
    objects: uniqueKinds.map((kind) => ({
      id: brief.seed + ":" + kind,
      kind,
      position: DEFAULT_POSITION[kind],
      size: DEFAULT_SIZE[kind],
      material: MATERIAL_FOR[kind],
      visibleFromCamera: true,
    })),
  };
}
