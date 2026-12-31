import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compileEpisodeRenderManifest } from "../src/episode/render-manifest.ts";

const fixture = JSON.parse(
  readFileSync(new URL("./fixtures/preview-episode.json", import.meta.url), "utf8"),
) as unknown;

test("compiles episode geometry, materials, world lighting and camera frames", () => {
  const manifest = compileEpisodeRenderManifest(fixture);

  assert.equal(manifest.episodeId, "episode-preview-fixture");
  assert.equal(manifest.frameCount, 24);
  assert.equal(manifest.cameraFrames.length, 24);
  assert.equal(manifest.environmentObjects.length, 2);
  assert.equal(manifest.environmentObjects[0].geometry, "surface");
  assert.equal(manifest.environmentObjects[1].geometry, "crate");
  assert.equal(manifest.environmentObjects[1].material.name, "wood");
  assert.match(manifest.environmentObjects[1].material.baseColor ?? "", /^#[0-9a-f]{6}$/);
  assert.equal(manifest.world.timeOfDay, "golden-hour");
  assert.equal(manifest.world.backgroundColor, "#af8a86");
  assert.equal(manifest.world.saturation, 1.05);
  assert.equal(manifest.cameraFrames[0].frame, 0);
  assert.equal(manifest.cameraFrames[12].timeMs, 500);
  assert.equal(manifest.cameraFrames[12].position[0], 0.5);
  assert.equal(manifest.cameraFrames[23].frame, 23);
  assert.deepEqual(manifest.characterFrames[0].characters.map((item) => item.characterId), ["main"]);
  assert.equal(manifest.characterFrames[0].characters[0].pose, "stand");
  assert.equal(manifest.characterFrames[12].characters[0].pose, "react");
  assert.equal(manifest.characterFrames[12].characters[0].expression, "surprised");
});

test("render manifest is a detached immutable snapshot", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  const manifest = compileEpisodeRenderManifest(episode);

  episode.environmentObjects[0].position[0] = 99;
  episode.shots[0].camera[0].position[0] = 99;
  episode.world.timeOfDay = "day";

  assert.equal(Object.isFrozen(manifest), true);
  assert.equal(Object.isFrozen(manifest.environmentObjects), true);
  assert.equal(Object.isFrozen(manifest.environmentObjects[0].position), true);
  assert.equal(manifest.environmentObjects[0].position[0], 0);
  assert.equal(manifest.cameraFrames[0].position[0], 0);
  assert.equal(manifest.world.timeOfDay, "golden-hour");
});

test("material variation is stable for identical episode seeds and object IDs", () => {
  const original = compileEpisodeRenderManifest(fixture);
  const same = compileEpisodeRenderManifest(fixture);
  const changedEpisode = JSON.parse(JSON.stringify(fixture));
  changedEpisode.seed = "another-seed";
  const changed = compileEpisodeRenderManifest(changedEpisode);

  assert.equal(
    original.environmentObjects[1].material.baseColor,
    same.environmentObjects[1].material.baseColor,
  );
  assert.notEqual(
    original.environmentObjects[1].material.baseColor,
    changed.environmentObjects[1].material.baseColor,
  );
});

test("defaults to day when an episode omits optional world settings", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  delete episode.world;
  const manifest = compileEpisodeRenderManifest(episode);

  assert.equal(manifest.world.timeOfDay, "day");
  assert.equal(manifest.world.saturation, 1.08);
});

test("rejects an episode with an uncovered render frame", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  episode.shots[0].durationMs = 500;
  episode.shots[0].camera[1].offsetMs = 500;

  assert.throws(
    () => compileEpisodeRenderManifest(episode),
    /shot timeline must end at episode durationMs/,
  );
});

test("rejects malformed episode data before producing a manifest", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  episode.schemaVersion = "invalid";

  assert.throws(
    () => compileEpisodeRenderManifest(episode),
    /Cannot compile camera timeline from invalid episode/,
  );
});

test("compiles character cues into deterministic per-frame states", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  episode.durationMs = 1500;
  episode.shots[0].durationMs = 1500;
  episode.characterCues = [
    {
      atMs: 0,
      characterId: "main",
      pose: "idle",
      expression: "curious",
      position: [0, 0, 0],
    },
    {
      atMs: 1000,
      characterId: "main",
      pose: "idle",
      expression: "surprised",
      position: [2, 0, 0],
      yawDeg: 90,
      scale: 1.5,
    },
  ];

  const manifest = compileEpisodeRenderManifest(episode);
  assert.equal(manifest.frameCount, 36);
  assert.equal(manifest.characterFrames.length, manifest.frameCount);
  assert.deepEqual(manifest.characterFrames[0].characters[0].position, [0, 0, 0]);
  assert.equal(manifest.characterFrames[0].characters[0].expression, "curious");
  assert.deepEqual(manifest.characterFrames[12].characters[0].position, [1, 0, 0]);
  assert.equal(manifest.characterFrames[12].characters[0].yawDeg, 45);
  assert.equal(manifest.characterFrames[12].characters[0].scale, 1.25);
  assert.equal(manifest.characterFrames[23].characters[0].expression, "curious");
  assert.deepEqual(manifest.characterFrames[23].characters[0].position, [23 / 12, 0, 0]);
  assert.equal(manifest.characterFrames[24].characters[0].expression, "surprised");
  assert.deepEqual(manifest.characterFrames[24].characters[0].position, [2, 0, 0]);
});

test("character cues remain absent before the first cue and are isolated by identity", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  episode.characterCues = [
    {
      atMs: 500,
      characterId: "main",
      pose: "idle",
      expression: "neutral",
      position: [0, 0, 0],
    },
    {
      atMs: 0,
      characterId: "support",
      pose: "idle",
      expression: "happy",
      position: [1, 0, 0],
    },
  ];

  const manifest = compileEpisodeRenderManifest(episode);
  assert.deepEqual(manifest.characterFrames[0].characters.map((item) => item.characterId), ["support"]);
  assert.deepEqual(
    manifest.characterFrames[12].characters.map((item) => item.characterId).sort(),
    ["main", "support"],
  );
});
