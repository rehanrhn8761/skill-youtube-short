import test from "node:test";
import assert from "node:assert/strict";
import {
  compileEpisodeCamera,
  evaluateEpisodeCamera,
} from "../src/episode/camera-adapter.ts";

const keyframe = (
  offsetMs: number,
  x: number,
  fovDeg = 50,
  rollDeg = 0,
) => ({
  offsetMs,
  position: [x, 0, 8] as [number, number, number],
  lookAt: [0, 1, 0] as [number, number, number],
  fovDeg,
  rollDeg,
});

function makeEpisode(options: {
  fps?: number;
  durationMs?: number;
  startMs?: number;
  shotDurationMs?: number;
  camera?: ReturnType<typeof keyframe>[];
} = {}) {
  const durationMs = options.durationMs ?? 1000;
  const startMs = options.startMs ?? 0;
  const shotDurationMs = options.shotDurationMs ?? durationMs;

  return {
    schemaVersion: "2.0.0",
    episodeId: "camera-adapter-test",
    seed: "camera-seed",
    fps: options.fps ?? 30,
    width: 1080,
    height: 1920,
    durationMs,
    wordsFile: "words.json",
    story: {
      title: "Camera test",
      premise: "Camera contract fixture.",
      narrationText: "Camera test narration.",
      language: "id-ID",
    },
    shots: [{
      id: "shot-01",
      startMs,
      durationMs: shotDurationMs,
      transition: { kind: "cut", durationMs: 0 },
      action: "Camera test action.",
      environmentObjectIds: [],
      characterIds: [],
      camera: options.camera ?? [
        keyframe(0, 0, 60, 0),
        keyframe(1000, 10, 30, 10),
      ],
    }],
    characterCues: [],
    audioCues: [],
    captionCues: [],
    environmentObjects: [],
  };
}

test("compiles a valid episode into an immutable camera snapshot", () => {
  const episode = makeEpisode();
  const timeline = compileEpisodeCamera(episode);

  episode.shots[0].camera[0].position[0] = 99;

  assert.equal(Object.isFrozen(timeline), true);
  assert.equal(Object.isFrozen(timeline.shots), true);
  assert.equal(Object.isFrozen(timeline.shots[0].camera[0].position), true);
  assert.equal(evaluateEpisodeCamera(timeline, 0).position[0], 0);
});

test("interpolates every camera channel between millisecond keyframes", () => {
  const timeline = compileEpisodeCamera(makeEpisode());
  const pose = evaluateEpisodeCamera(timeline, 15);

  assert.deepEqual(pose.position, [5, 0, 8]);
  assert.deepEqual(pose.lookAt, [0, 1, 0]);
  assert.equal(pose.fov, 45);
  assert.equal(pose.roll, 5);
  assert.equal(pose.shotId, "shot-01");
});

test("evaluates multi-keyframe paths across the correct segment", () => {
  const timeline = compileEpisodeCamera(makeEpisode({
    camera: [
      keyframe(0, 0, 60, 0),
      keyframe(500, 10, 40, 5),
      keyframe(1000, 20, 20, 10),
    ],
  }));

  const middle = evaluateEpisodeCamera(timeline, 15);
  const later = evaluateEpisodeCamera(timeline, 22);

  assert.equal(middle.position[0], 10);
  assert.equal(middle.fov, 40);
  assert.ok(later.position[0] > 10 && later.position[0] < 20);
  assert.ok(later.fov > 20 && later.fov < 40);
});

test("holds the first and last keyframe outside their keyed intervals", () => {
  const timeline = compileEpisodeCamera(makeEpisode({
    camera: [
      keyframe(250, 3, 42, -2),
      keyframe(750, 9, 32, 4),
    ],
  }));

  assert.equal(evaluateEpisodeCamera(timeline, 0).position[0], 3);
  assert.equal(evaluateEpisodeCamera(timeline, 29).position[0], 9);
});

test("uses exact millisecond shot boundaries without frame rounding", () => {
  const episode = makeEpisode({
    startMs: 0,
    shotDurationMs: 100,
    camera: [keyframe(0, 7)],
  });
  episode.shots.push({
    id: "shot-02",
    startMs: 100,
    durationMs: 900,
    transition: { kind: "cut", durationMs: 0 },
    action: "Second camera test action.",
    environmentObjectIds: [],
    characterIds: [],
    camera: [keyframe(0, 20)],
  });

  const timeline = compileEpisodeCamera(episode);
  assert.equal(evaluateEpisodeCamera(timeline, 2).shotId, "shot-01");
  assert.equal(evaluateEpisodeCamera(timeline, 3).shotId, "shot-02");
  assert.equal(evaluateEpisodeCamera(timeline, 3).position[0], 20);
  assert.throws(() => evaluateEpisodeCamera(timeline, 30), /outside the episode duration/);
});

test("rejects gaps in the shot timeline before frame evaluation", () => {
  const episode = makeEpisode({ camera: [keyframe(0, 0)] });
  episode.shots.push({
    id: "shot-02",
    startMs: 500,
    durationMs: 500,
    transition: { kind: "cut", durationMs: 0 },
    camera: [keyframe(0, 20)],
  });
  episode.shots[0].durationMs = 250;

  assert.throws(
    () => compileEpisodeCamera(episode),
    /shot timeline cannot contain gaps/,
  );
});

test("requires the first shot to start at zero and the final shot to cover episode end", () => {
  const leadingGap = makeEpisode({ startMs: 100, shotDurationMs: 900 });
  assert.throws(
    () => compileEpisodeCamera(leadingGap),
    /shot timeline cannot contain gaps/,
  );

  const trailingGap = makeEpisode({ shotDurationMs: 900 });
  assert.throws(
    () => compileEpisodeCamera(trailingGap),
    /shot timeline must end at episode durationMs/,
  );
});

test("rejects invalid episodes and invalid frame indices", () => {
  const episode = makeEpisode();
  episode.shots[0].camera[1].offsetMs = 0;

  assert.throws(
    () => compileEpisodeCamera(episode),
    /Cannot compile camera timeline from invalid episode/,
  );

  const timeline = compileEpisodeCamera(makeEpisode());
  assert.throws(() => evaluateEpisodeCamera(timeline, -1), RangeError);
  assert.throws(() => evaluateEpisodeCamera(timeline, 1.5), RangeError);
});

test("camera evaluation is deterministic when frames are requested out of order", () => {
  const timeline = compileEpisodeCamera(makeEpisode());
  const expected = evaluateEpisodeCamera(timeline, 15);

  evaluateEpisodeCamera(timeline, 28);
  evaluateEpisodeCamera(timeline, 3);

  assert.deepEqual(evaluateEpisodeCamera(timeline, 15), expected);
});
