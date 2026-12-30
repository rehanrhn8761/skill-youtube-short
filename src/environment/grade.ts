export interface GradeSettings {
  saturation: number;
  targetLuminance: readonly [number, number];
  toneMapping: "neutral";
  fogTintStrength: number;
}

export const DAY_GRADE: GradeSettings = {
  saturation: 1.08,
  targetLuminance: [100, 130],
  toneMapping: "neutral",
  fogTintStrength: 0.3,
};

export const GOLDEN_HOUR_GRADE: GradeSettings = {
  saturation: 1.05,
  targetLuminance: [100, 130],
  toneMapping: "neutral",
  fogTintStrength: 0.3,
};
