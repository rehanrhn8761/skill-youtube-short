export type TimeOfDay = "day" | "golden-hour";

export interface WorldPalette {
  sky: string;
  horizon: string;
  keyLight: string;
  sunDisc: string;
  fogNear: number;
  fogFar: number;
  sunAzimuthDeg: number;
  sunElevationDeg: number;
}

export interface WorldConfig {
  id: string;
  timeOfDay: TimeOfDay;
  palette: WorldPalette;
  buildingHeights: readonly [number, number, number];
  stoneDesaturation: number;
  deckChroma: readonly [number, number];
}

export const WORLD_PRESETS: Readonly<Record<TimeOfDay, WorldPalette>> = {
  day: {
    sky: "#3e7fd2",
    horizon: "#b8d0ec",
    keyLight: "#FFB36B",
    sunDisc: "#ffcf9e",
    fogNear: 25,
    fogFar: 420,
    sunAzimuthDeg: 75,
    sunElevationDeg: 48,
  },
  "golden-hour": {
    sky: "#ffc47c",
    horizon: "#8a6f8a",
    keyLight: "#FFB36B",
    sunDisc: "#ffcf9e",
    fogNear: 20,
    fogFar: 360,
    sunAzimuthDeg: 6,
    sunElevationDeg: 7,
  },
};

export function createWorldConfig(
  id: string,
  timeOfDay: TimeOfDay,
): WorldConfig {
  if (!id.trim()) {
    throw new RangeError("world id must not be empty");
  }

  return {
    id,
    timeOfDay,
    palette: { ...WORLD_PRESETS[timeOfDay] },
    buildingHeights: [7, 8.4, 9.8],
    stoneDesaturation: 0.35,
    deckChroma: [0.51, 0.58],
  };
}
