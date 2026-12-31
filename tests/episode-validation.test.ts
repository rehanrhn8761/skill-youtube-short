import test from "node:test";
import assert from "node:assert/strict";
import { validateEpisode } from "../src/episode/validate.ts";

const validEpisode = () => ({
  schemaVersion: "2.0.0",
  episodeId: "episode-test",
  seed: "fixture-01",
  fps: 30,
  width: 1080,
  height: 1920,
  durationMs: 4000,
  wordsFile: "words.json",
  story: {
    title: "Cerita Uji",
    premise: "Sebuah objek sederhana memicu pertanyaan.",
    narrationText: "Ini adalah narasi uji.",
    language: "id-ID",
  },
  shots: [{
    id: "shot-01",
    startMs: 0,
    durationMs: 4000,
    transition: { kind: "cut", durationMs: 0 },
    action: "Karakter memperhatikan objek di depannya.",
    environmentObjectIds: ["ground-01"],
    characterIds: ["main"],
    camera: [{
      offsetMs: 0,
      position: [0, -6, 3],
      lookAt: [0, 0, 1],
      fovDeg: 45,
      rollDeg: 0,
    }],
  }],
  environmentObjects: [{
    id: "ground-01",
    kind: "ground",
    position: [0, 0, 0],
    size: [8, 8, 0.2],
    material: "matte-cream",
    layer: "midground",
  }],
  characterCues: [{
    atMs: 1000,
    characterId: "main",
    pose: "idle",
    expression: "curious",
    position: [0, 0, 0],
  }],
  audioCues: [{
    id: "narration-01",
    kind: "narration",
    startMs: 0,
    endMs: 3500,
    asset: "audio/narration.wav",
  }],
  captionCues: [{
    startMs: 100,
    endMs: 800,
    text: "A simple test.",
    wordStartIndex: 0,
    wordEndIndex: 3,
  }],
});

test("accepts a complete episode with millisecond timeline data", () => {
  const result = validateEpisode(validEpisode());
  assert.equal(result.valid, true, JSON.stringify(result.issues));
  assert.deepEqual(result.issues, []);
});

test("requires non-empty story metadata and narration text", () => {
  const episode = validEpisode();
  episode.story.narrationText = "   ";
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.path === "$.story.narrationText"));
});

test("requires shot action and valid unique environment and character references", () => {
  const episode = validEpisode();
  episode.shots[0].action = "";
  episode.shots[0].environmentObjectIds = ["missing", "missing"];
  episode.shots[0].characterIds = ["unknown"];
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.path === "$.shots[0].action"));
  assert.ok(issues.some((issue) => issue.message === "must be unique"));
  assert.ok(issues.some((issue) => issue.message === "references unknown environment object: missing"));
  assert.ok(issues.some((issue) => issue.message === "references unknown character: unknown"));
});

test("rejects environment kinds without renderer geometry", () => {
  const episode = validEpisode();
  episode.environmentObjects[0].kind = "story-specific-unlisted-object";
  assert.ok(validateEpisode(episode).issues.some((issue) =>
    issue.path === "$.environmentObjects[0].kind" &&
    issue.message === "must be a supported environment kind"));
});

test("rejects non-integer frame rates instead of coercing strings", () => {
  const episode = validEpisode();
  (episode as { fps: unknown }).fps = "30";
  assert.ok(validateEpisode(episode).issues.some((issue) => issue.path === "$.fps"));
});

test("rejects non-object and missing required episode data", () => {
  assert.equal(validateEpisode(null).valid, false);
  const episode = validEpisode();
  delete (episode as { seed?: string }).seed;
  assert.ok(validateEpisode(episode).issues.some((issue) => issue.path === "$"));
});

test("rejects duplicate shot identifiers and overlapping shots", () => {
  const episode = validEpisode();
  const second = structuredClone(episode.shots[0]);
  second.id = "shot-01";
  second.startMs = 2000;
  episode.shots.push(second);
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.message === "must be unique"));
  assert.ok(issues.some((issue) => issue.message === "overlaps or is out of order"));
});

test("requires zero duration for cut transitions but permits timed transitions", () => {
  const cutEpisode = validEpisode();
  cutEpisode.shots[0].transition.durationMs = 200;
  assert.ok(
    validateEpisode(cutEpisode).issues.some(
      (issue) => issue.path === "$.shots[0].transition.durationMs" &&
        issue.message === "must be zero for cut transitions",
    ),
  );

  const animatedTransitionEpisode = validEpisode();
  animatedTransitionEpisode.shots[0].transition = {
    kind: "crossfade",
    durationMs: 200,
  };
  assert.equal(validateEpisode(animatedTransitionEpisode).valid, true);
});

test("rejects camera keyframes outside their shot and invalid vectors", () => {
  const episode = validEpisode();
  episode.shots[0].camera[0].offsetMs = 5000;
  episode.shots[0].camera[0].position = [0, 1];
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.path.endsWith(".offsetMs")));
  assert.ok(issues.some((issue) => issue.path.endsWith(".position")));
});

test("rejects camera keyframes that are duplicated or out of order", () => {
  const episode = validEpisode();
  episode.shots[0].camera.push({
    offsetMs: 2000,
    position: [1, -6, 3],
    lookAt: [0, 0, 1],
    fovDeg: 45,
    rollDeg: 0,
  });
  episode.shots[0].camera.push({
    offsetMs: 2000,
    position: [2, -6, 3],
    lookAt: [0, 0, 1],
    fovDeg: 45,
    rollDeg: 0,
  });
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.path === "$.shots[0].camera[2].offsetMs"));
});

test("rejects cues beyond episode duration and malformed captions", () => {
  const episode = validEpisode();
  episode.audioCues[0].endMs = 5000;
  episode.captionCues[0].wordEndIndex = -1;
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.path.endsWith(".endMs")));
  assert.ok(issues.some((issue) => issue.path.endsWith(".wordEndIndex")));
});

test("rejects unknown fields and non-positive environment dimensions", () => {
  const episode = validEpisode() as ReturnType<typeof validEpisode> & { surprise?: boolean };
  episode.surprise = true;
  episode.environmentObjects[0].size = [8, 0, 0.2];
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.path === "$"));
  assert.ok(issues.some((issue) => issue.path.endsWith(".size")));
});


test("accepts day and golden-hour world settings and rejects unknown presets", () => {
  const episode = validEpisode() as ReturnType<typeof validEpisode> & { world?: unknown };
  episode.world = { timeOfDay: "golden-hour" };
  assert.equal(validateEpisode(episode).valid, true);

  episode.world = { timeOfDay: "night" };
  assert.ok(validateEpisode(episode).issues.some(
    (issue) => issue.path === "$.world.timeOfDay",
  ));

  episode.world = { timeOfDay: "day", mood: "untracked" };
  assert.ok(validateEpisode(episode).issues.some(
    (issue) => issue.path === "$.world",
  ));
});

test("rejects duplicate or out-of-order character cue times for one identity", () => {
  const episode = validEpisode();
  episode.characterCues.push({
    ...episode.characterCues[0],
    atMs: 1000,
    position: [1, 0, 0],
  });
  episode.characterCues.push({
    ...episode.characterCues[0],
    atMs: 1000,
    position: [2, 0, 0],
  });

  assert.ok(validateEpisode(episode).issues.some(
    (issue) => issue.path === "$.characterCues[2].atMs" &&
      issue.message === "must be strictly increasing for each character",
  ));
});

test("rejects character poses and expressions unsupported by the preview rig", () => {
  const episode = validEpisode();
  episode.characterCues[0].pose = "run";
  episode.characterCues[0].expression = "confused";
  const issues = validateEpisode(episode).issues;
  assert.ok(issues.some((issue) => issue.path === "$.characterCues[0].pose"));
  assert.ok(issues.some((issue) => issue.path === "$.characterCues[0].expression"));
});
