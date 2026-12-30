import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compileEpisodeRenderManifest } from "../src/episode/render-manifest.ts";

const fixture = JSON.parse(
  readFileSync(new URL("./fixtures/preview-episode.json", import.meta.url), "utf8"),
) as unknown;

test("compiles episode environment and every camera frame into a render manifest", () => {
  const manifest = compileEpisodeRenderManifest(fixture);

  assert.equal(manifest.episodeId, "episode-preview-fixture");
  assert.equal(manifest.frameCount, 24);
  assert.equal(manifest.cameraFrames.length, 24);
  assert.equal(manifest.environmentObjects.length, 2);
  assert.equal(manifest.cameraFrames[0].frame, 0);
  assert.equal(manifest.cameraFrames[12].timeMs, 500);
  assert.equal(manifest.cameraFrames[12].position[0], 0.5);
  assert.equal(manifest.cameraFrames[23].frame, 23);
});

test("render manifest is a detached immutable snapshot", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  const manifest = compileEpisodeRenderManifest(episode);

  episode.environmentObjects[0].position[0] = 99;
  episode.shots[0].camera[0].position[0] = 99;

  assert.equal(Object.isFrozen(manifest), true);
  assert.equal(Object.isFrozen(manifest.environmentObjects), true);
  assert.equal(Object.isFrozen(manifest.environmentObjects[0].position), true);
  assert.equal(manifest.environmentObjects[0].position[0], 0);
  assert.equal(manifest.cameraFrames[0].position[0], 0);
});

test("rejects an episode with an uncovered render frame", () => {
  const episode = JSON.parse(JSON.stringify(fixture));
  episode.shots[0].durationMs = 500;
  episode.shots[0].camera[1].offsetMs = 500;

  assert.throws(
    () => compileEpisodeRenderManifest(episode),
    /no camera shot covers frame/,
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
