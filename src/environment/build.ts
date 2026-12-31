export type EnvironmentObjectKind =
  | "ground"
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

export type EnvironmentGeometry =
  | "building"
  | "paved-surface"
  | "barrel"
  | "crate"
  | "wagon"
  | "trough"
  | "rail"
  | "tower"
  | "lamp"
  | "well"
  | "pole"
  | "fence"
  | "planked-surface"
  | "surface"
  | "wall"
  | "facade"
  | "roof"
  | "structure";

export const ENVIRONMENT_GEOMETRY: Readonly<
  Record<EnvironmentObjectKind, EnvironmentGeometry>
> = {
  ground: "surface",
  building: "building",
  "cobblestone-road": "paved-surface",
  barrel: "barrel",
  crate: "crate",
  wagon: "wagon",
  trough: "trough",
  "hitching-rail": "rail",
  "water-tower": "tower",
  lamp: "lamp",
  well: "well",
  "telegraph-pole": "pole",
  fence: "fence",
  "wooden-deck": "planked-surface",
  grass: "surface",
  "stone-wall": "wall",
  "brick-facade": "facade",
  roof: "roof",
  "wooden-structure": "structure",
  water: "surface",
};

export function resolveEnvironmentGeometry(kind: string): EnvironmentGeometry {
  if (!Object.hasOwn(ENVIRONMENT_GEOMETRY, kind)) {
    throw new RangeError("unsupported environment object kind: " + kind);
  }
  return ENVIRONMENT_GEOMETRY[kind as EnvironmentObjectKind];
}
