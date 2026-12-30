import test from "node:test";
import assert from "node:assert/strict";
import { frameToSeconds, clamp } from "../src/core/frame.ts";
import {
  smootherstep,
  interpolateNumber,
  interpolateVec3,
} from "../src/camera/easing.ts";

test("frame time is derived only from frame and fps", () => {
  assert.equal(frameToSeconds(30, 30), 1);
  assert.equal(frameToSeconds(45, 30), 1.5);
});

test("invalid frame and fps values are rejected", () => {
  assert.throws(() => frameToSeconds(-1, 30), RangeError);
  assert.throws(() => frameToSeconds(1.5, 30), RangeError);
  assert.throws(() => frameToSeconds(1, 0), RangeError);
});

test("clamp bounds values", () => {
  assert.equal(clamp(-1, 0, 1), 0);
  assert.equal(clamp(0.5, 0, 1), 0.5);
  assert.equal(clamp(2, 0, 1), 1);
});

test("smootherstep has stable endpoints and midpoint", () => {
  assert.equal(smootherstep(0), 0);
  assert.equal(smootherstep(0.5), 0.5);
  assert.equal(smootherstep(1), 1);
  assert.equal(smootherstep(-1), 0);
  assert.equal(smootherstep(2), 1);
});

test("camera interpolation is deterministic", () => {
  assert.equal(interpolateNumber(10, 20, 0.5), 15);
  assert.deepEqual(
    interpolateVec3([0, 2, 4], [10, 12, 14], 0.5),
    [5, 7, 9],
  );
});
