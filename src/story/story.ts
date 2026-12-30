export type Vec3 = readonly [number, number, number];

export type TransitionKind =
  | "cut"
  | "crossfade"
  | "zoom-match"
  | "punch"
  | "flash"
  | "blur"
  | "whip";

export interface ShotTransition {
  kind: TransitionKind;
  durationFrames: number;
}

export interface CameraPath {
  positionFrom: Vec3;
  positionTo: Vec3;
  lookAtFrom: Vec3;
  lookAtTo: Vec3;
  fovFrom: number;
  fovTo: number;
  rollFrom: number;
  rollTo: number;
  glideFrames: number;
}

export interface Shot {
  id: string;
  startFrame: number;
  durationFrames: number;
  cut: boolean;
  transition: ShotTransition;
  camera: CameraPath;
}

export interface Story {
  id: string;
  fps: number;
  shots: readonly Shot[];
}
