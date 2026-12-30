import test from "node:test";
import assert from "node:assert/strict";
import { evaluateCamera, validateShots } from "../src/camera/camera.ts";
import type { Shot } from "../src/story/story.ts";

const shot: Shot = {
  id: "opening",
  startFrame: 0,
  durationFrames: 30,
  cut: true,
  transition: { kind: "cut", durationFrames: 0 },
  camera: {
    positionFrom: [0, 2, 8],
    positionTo: [0, 2, 4],
    lookAtFrom: [0, 1, 0],
    lookAtTo: [0, 1, 0],
    fovFrom: 50,
    fovTo: 35,
    rollFrom: 0,
    rollTo: 0.04,
    glideFrames: 20,
  },
};

test("camera pose is evaluated from the requested frame", () => {
  const start = evaluateCamera([shot], 0);
  const middle = evaluateCamera([shot], 10);
  const end = evaluateCamera([shot], 19);
  const held = evaluateCamera([shot], 29);

  assert.deepEqual(start.position, [0, 2, 8]);
  assert.notDeepEqual(middle.position, start.position);
  assert.deepEqual(end.position, [0, 2, 4]);
  assert.deepEqual(held.position, end.position);
  assert.equal(held.fov, 35);
});

test("the same frame always returns the same camera pose", () => {
  assert.deepEqual(
    evaluateCamera([shot], 12),
    evaluateCamera([shot], 12),
  );
});

test("each shot owns its camera path", () => {
  const second: Shot = {
    ...shot,
    id: "close-up",
    startFrame: 30,
    camera: {
      ...shot.camera,
      positionFrom: [2, 1, 5],
      positionTo: [1, 1, 3],
    },
  };

  assert.equal(evaluateCamera([shot, second], 30).shotId, "close-up");
  assert.deepEqual(
    evaluateCamera([shot, second], 30).position,
    [2, 1, 5],
  );
});

test("invalid overlapping shots and missing frames are rejected", () => {
  const overlap = { ...shot, id: "overlap", startFrame: 20 };
  assert.throws(() => validateShots([shot, overlap]), RangeError);
  assert.throws(() => evaluateCamera([shot], 30), RangeError);
});

test("invalid camera parameters are rejected", () => {
  const invalid = {
    ...shot,
    camera: { ...shot.camera, fovTo: 180 },
  };
  assert.throws(() => validateShots([invalid]), RangeError);
});
