import { ENVIRONMENT_GEOMETRY } from "../environment/build.ts";

export type EpisodeIssue = {
  path: string;
  message: string;
};

export type EpisodeValidation = {
  valid: boolean;
  issues: EpisodeIssue[];
};

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isInteger = (value: unknown): value is number =>
  isFiniteNumber(value) && Number.isInteger(value);

const hasKeys = (value: JsonObject, required: readonly string[]) =>
  required.every((key) => Object.hasOwn(value, key));

const hasOnlyKeys = (value: JsonObject, allowed: readonly string[]) =>
  Object.keys(value).every((key) => allowed.includes(key));

const isVec3 = (value: unknown): value is [number, number, number] =>
  Array.isArray(value) &&
  value.length === 3 &&
  value.every(isFiniteNumber);

function add(issues: EpisodeIssue[], path: string, message: string) {
  issues.push({ path, message });
}

function validateVector(value: unknown, path: string, issues: EpisodeIssue[]) {
  if (!isVec3(value)) add(issues, path, "must be an array of three finite numbers");
}

function validateEpisode(input: unknown): EpisodeValidation {
  const issues: EpisodeIssue[] = [];
  if (!isObject(input)) {
    return { valid: false, issues: [{ path: "$", message: "must be an object" }] };
  }

  const requiredRootKeys = [
    "schemaVersion", "episodeId", "seed", "fps", "width", "height",
    "durationMs", "wordsFile", "story", "shots", "environmentObjects",
    "characterCues", "audioCues", "captionCues",
  ];
  const allowedRootKeys = [...requiredRootKeys, "world"];
  if (!hasOnlyKeys(input, allowedRootKeys)) add(issues, "$", "contains unsupported properties");
  if (!hasKeys(input, requiredRootKeys)) add(issues, "$", "is missing required properties");
  if (input.schemaVersion !== "2.0.0") add(issues, "$.schemaVersion", "must be 2.0.0");
  if (!isString(input.episodeId)) add(issues, "$.episodeId", "must be a non-empty string");
  if (!isString(input.seed)) add(issues, "$.seed", "must be a non-empty string");
  if (!isInteger(input.fps) || ![24, 30, 60].includes(input.fps)) {
    add(issues, "$.fps", "must be the integer 24, 30, or 60");
  }
  if (input.width !== 1080 || input.height !== 1920) {
    add(issues, "$", "output dimensions must be 1080x1920 portrait");
  }
  if (!isInteger(input.durationMs) || input.durationMs <= 0) {
    add(issues, "$.durationMs", "must be a positive integer");
  }
  if (input.wordsFile !== "words.json") add(issues, "$.wordsFile", "must reference words.json");

  if (!isObject(input.story)) {
    add(issues, "$.story", "must be an object");
  } else {
    const storyKeys = ["title", "premise", "narrationText", "language"];
    if (!hasKeys(input.story, storyKeys) || !hasOnlyKeys(input.story, storyKeys)) {
      add(issues, "$.story", "has missing or unsupported properties");
    }
    for (const key of storyKeys) {
      if (!isString(input.story[key])) add(issues, "$.story." + key, "must be a non-empty string");
    }
  }

  if (input.world !== undefined) {
    if (!isObject(input.world)) {
      add(issues, "$.world", "must be an object");
    } else {
      if (!hasKeys(input.world, ["timeOfDay"]) || !hasOnlyKeys(input.world, ["timeOfDay"])) {
        add(issues, "$.world", "must contain only timeOfDay");
      }
      if (!["day", "golden-hour"].includes(String(input.world.timeOfDay))) {
        add(issues, "$.world.timeOfDay", "must be day or golden-hour");
      }
    }
  }

  const duration = isInteger(input.durationMs) && input.durationMs > 0 ? input.durationMs : 0;
  const arrays = ["shots", "environmentObjects", "characterCues", "audioCues", "captionCues"] as const;
  for (const key of arrays) {
    if (!Array.isArray(input[key])) add(issues, "$." + key, "must be an array");
  }

  const shots = Array.isArray(input.shots) ? input.shots : [];
  if (shots.length === 0) add(issues, "$.shots", "must contain at least one shot");
  const shotIds = new Set<string>();
  const shotEnvironmentReferences: Array<{ path: string; ids: string[] }> = [];
  const shotCharacterReferences: Array<{ path: string; ids: string[] }> = [];
  let previousShotEnd = 0;
  shots.forEach((raw, index) => {
    const path = "$.shots[" + index + "]";
    if (!isObject(raw)) { add(issues, path, "must be an object"); return; }
    const keys = [
      "id", "startMs", "durationMs", "transition", "camera",
      "action", "environmentObjectIds", "characterIds",
    ];
    if (!hasKeys(raw, keys) || !hasOnlyKeys(raw, keys)) add(issues, path, "has missing or unsupported properties");
    if (!isString(raw.action)) add(issues, path + ".action", "must be a non-empty string");
    for (const [field, target] of [
      ["environmentObjectIds", shotEnvironmentReferences],
      ["characterIds", shotCharacterReferences],
    ] as const) {
      const references = raw[field];
      if (!Array.isArray(references)) {
        add(issues, path + "." + field, "must be an array");
        continue;
      }
      const seen = new Set<string>();
      const ids: string[] = [];
      references.forEach((reference, referenceIndex) => {
        if (!isString(reference)) {
          add(issues, path + "." + field + "[" + referenceIndex + "]", "must be a non-empty string");
          return;
        }
        if (seen.has(reference)) {
          add(issues, path + "." + field + "[" + referenceIndex + "]", "must be unique");
        } else {
          seen.add(reference);
        }
        ids.push(reference);
      });
      target.push({ path: path + "." + field, ids });
    }
    if (!isString(raw.id)) add(issues, path + ".id", "must be a non-empty string");
    else if (shotIds.has(raw.id)) add(issues, path + ".id", "must be unique");
    else shotIds.add(raw.id);
    const start = raw.startMs;
    const length = raw.durationMs;
    if (!isInteger(start) || start < 0) add(issues, path + ".startMs", "must be a non-negative integer");
    if (!isInteger(length) || length <= 0) add(issues, path + ".durationMs", "must be a positive integer");
    if (isInteger(start) && isInteger(length) && start >= 0 && length > 0) {
      const end = start + length;
      if (end > duration) add(issues, path, "extends beyond episode duration");
      if (start < previousShotEnd) {
        add(issues, path + ".startMs", "overlaps or is out of order");
      } else if (start > previousShotEnd) {
        add(issues, path + ".startMs", "shot timeline cannot contain gaps");
      }
      previousShotEnd = end;
    }
    if (!isObject(raw.transition)) add(issues, path + ".transition", "must be an object");
    else {
      if (!hasOnlyKeys(raw.transition, ["kind", "durationMs"]) ||
          !hasKeys(raw.transition, ["kind", "durationMs"])) add(issues, path + ".transition", "has missing or unsupported properties");
      if (!["cut", "crossfade", "zoom-match", "punch", "flash", "blur", "whip"].includes(String(raw.transition.kind))) {
        add(issues, path + ".transition.kind", "is not a supported transition");
      }
      if (!isInteger(raw.transition.durationMs) || raw.transition.durationMs < 0) {
        add(issues, path + ".transition.durationMs", "must be a non-negative integer");
      } else if (raw.transition.kind === "cut" && raw.transition.durationMs !== 0) {
        add(issues, path + ".transition.durationMs", "must be zero for cut transitions");
      }
    }
    if (!Array.isArray(raw.camera) || raw.camera.length === 0) add(issues, path + ".camera", "must contain at least one keyframe");
    else {
      let previousCameraOffset = -1;
      raw.camera.forEach((frame, frameIndex) => {
        const framePath = path + ".camera[" + frameIndex + "]";
        if (!isObject(frame)) { add(issues, framePath, "must be an object"); return; }
        const frameKeys = ["offsetMs", "position", "lookAt", "fovDeg", "rollDeg"];
        if (!hasKeys(frame, frameKeys) || !hasOnlyKeys(frame, frameKeys)) {
          add(issues, framePath, "has missing or unsupported properties");
        }
        if (!isInteger(frame.offsetMs) || frame.offsetMs < 0 || (isInteger(length) && frame.offsetMs > length)) {
          add(issues, framePath + ".offsetMs", "must fall within the shot duration");
        } else {
          if (frame.offsetMs <= previousCameraOffset) {
            add(issues, framePath + ".offsetMs", "must be strictly increasing within the shot");
          }
          previousCameraOffset = frame.offsetMs;
        }
        validateVector(frame.position, framePath + ".position", issues);
        validateVector(frame.lookAt, framePath + ".lookAt", issues);
        if (!isFiniteNumber(frame.fovDeg) || frame.fovDeg <= 0 || frame.fovDeg >= 180) {
          add(issues, framePath + ".fovDeg", "must be between 0 and 180 degrees");
        }
        if (!isFiniteNumber(frame.rollDeg)) add(issues, framePath + ".rollDeg", "must be finite");
      });
    }
  });

  if (shots.length > 0 && previousShotEnd < duration) {
    add(issues, "$.shots", "shot timeline must end at episode durationMs");
  }

  const env = Array.isArray(input.environmentObjects) ? input.environmentObjects : [];
  const envIds = new Set<string>();
  env.forEach((raw, index) => {
    const path = "$.environmentObjects[" + index + "]";
    if (!isObject(raw)) { add(issues, path, "must be an object"); return; }
    const keys = ["id", "kind", "position", "size", "material", "layer"];
    if (!hasKeys(raw, keys.slice(0, 5)) || !hasOnlyKeys(raw, keys)) add(issues, path, "has missing or unsupported properties");
    if (!isString(raw.id)) add(issues, path + ".id", "must be a non-empty string");
    else if (envIds.has(raw.id)) add(issues, path + ".id", "must be unique");
    else envIds.add(raw.id);
    if (!isString(raw.kind)) {
      add(issues, path + ".kind", "must be a non-empty string");
    } else if (!Object.hasOwn(ENVIRONMENT_GEOMETRY, raw.kind)) {
      add(issues, path + ".kind", "must be a supported environment kind");
    }
    if (!isString(raw.material)) add(issues, path + ".material", "must be a non-empty string");
    validateVector(raw.position, path + ".position", issues);
    if (!isVec3(raw.size) || raw.size.some((part) => part <= 0)) {
      add(issues, path + ".size", "must contain three positive finite numbers");
    }
    if (raw.layer !== undefined && !["foreground", "midground", "background"].includes(String(raw.layer))) {
      add(issues, path + ".layer", "must be foreground, midground, or background");
    }
  });

  const characterCues = Array.isArray(input.characterCues) ? input.characterCues : [];
  const characterIds = new Set<string>();
  const lastCharacterCueTime = new Map<string, number>();
  characterCues.forEach((raw, index) => {
    const path = "$.characterCues[" + index + "]";
    if (!isObject(raw)) { add(issues, path, "must be an object"); return; }
    const keys = ["atMs", "characterId", "pose", "expression", "position", "yawDeg", "scale"];
    if (!hasKeys(raw, keys.slice(0, 5)) || !hasOnlyKeys(raw, keys)) add(issues, path, "has missing or unsupported properties");
    if (!isInteger(raw.atMs) || raw.atMs < 0 || raw.atMs > duration) add(issues, path + ".atMs", "must fall within episode duration");
    for (const key of ["characterId", "pose", "expression"]) {
      if (!isString(raw[key])) add(issues, path + "." + key, "must be a non-empty string");
    }
    if (isString(raw.pose) && !["idle", "stand", "react"].includes(raw.pose)) {
      add(issues, path + ".pose", "must be idle, stand, or react");
    }
    if (isString(raw.expression) && !["neutral", "curious", "surprised", "happy"].includes(raw.expression)) {
      add(issues, path + ".expression", "must be neutral, curious, surprised, or happy");
    }
    if (isString(raw.characterId)) characterIds.add(raw.characterId);
    if (isString(raw.characterId) && isInteger(raw.atMs) && raw.atMs >= 0) {
      const previous = lastCharacterCueTime.get(raw.characterId);
      if (previous !== undefined && raw.atMs <= previous) {
        add(issues, path + ".atMs", "must be strictly increasing for each character");
      }
      lastCharacterCueTime.set(raw.characterId, raw.atMs);
    }
    validateVector(raw.position, path + ".position", issues);
    if (raw.yawDeg !== undefined && !isFiniteNumber(raw.yawDeg)) add(issues, path + ".yawDeg", "must be finite");
    if (raw.scale !== undefined && (!isFiniteNumber(raw.scale) || raw.scale <= 0)) add(issues, path + ".scale", "must be positive");
  });

  for (const reference of shotEnvironmentReferences) {
    for (const id of reference.ids) {
      if (!envIds.has(id)) add(issues, reference.path, "references unknown environment object: " + id);
    }
  }
  for (const reference of shotCharacterReferences) {
    for (const id of reference.ids) {
      if (!characterIds.has(id)) add(issues, reference.path, "references unknown character: " + id);
    }
  }

  const audioCues = Array.isArray(input.audioCues) ? input.audioCues : [];
  audioCues.forEach((raw, index) => {
    const path = "$.audioCues[" + index + "]";
    if (!isObject(raw)) { add(issues, path, "must be an object"); return; }
    const keys = ["id", "kind", "startMs", "endMs", "asset", "gainDb", "duckMusic"];
    if (!hasKeys(raw, keys.slice(0, 5)) || !hasOnlyKeys(raw, keys)) add(issues, path, "has missing or unsupported properties");
    if (!isString(raw.id)) add(issues, path + ".id", "must be a non-empty string");
    if (!["narration", "music", "sfx"].includes(String(raw.kind))) add(issues, path + ".kind", "is unsupported");
    if (!isInteger(raw.startMs) || raw.startMs < 0) add(issues, path + ".startMs", "must be a non-negative integer");
    if (!isInteger(raw.endMs) || raw.endMs <= Number(raw.startMs) || raw.endMs > duration) {
      add(issues, path + ".endMs", "must be after startMs and within episode duration");
    }
    if (!isString(raw.asset)) add(issues, path + ".asset", "must be a non-empty asset path");
    if (raw.gainDb !== undefined && !isFiniteNumber(raw.gainDb)) add(issues, path + ".gainDb", "must be finite");
    if (raw.duckMusic !== undefined && typeof raw.duckMusic !== "boolean") add(issues, path + ".duckMusic", "must be boolean");
  });

  const captionCues = Array.isArray(input.captionCues) ? input.captionCues : [];
  captionCues.forEach((raw, index) => {
    const path = "$.captionCues[" + index + "]";
    if (!isObject(raw)) { add(issues, path, "must be an object"); return; }
    const keys = ["startMs", "endMs", "text", "wordStartIndex", "wordEndIndex"];
    if (!hasKeys(raw, keys) || !hasOnlyKeys(raw, keys)) add(issues, path, "has missing or unsupported properties");
    if (!isInteger(raw.startMs) || raw.startMs < 0) add(issues, path + ".startMs", "must be a non-negative integer");
    if (!isInteger(raw.endMs) || raw.endMs <= Number(raw.startMs) || raw.endMs > duration) add(issues, path + ".endMs", "must be after startMs and within episode duration");
    if (!isString(raw.text)) add(issues, path + ".text", "must be non-empty");
    if (!isInteger(raw.wordStartIndex) || raw.wordStartIndex < 0) add(issues, path + ".wordStartIndex", "must be a non-negative integer");
    if (!isInteger(raw.wordEndIndex) || raw.wordEndIndex < Number(raw.wordStartIndex)) add(issues, path + ".wordEndIndex", "must be >= wordStartIndex");
  });

  return { valid: issues.length === 0, issues };
}

export { validateEpisode };
