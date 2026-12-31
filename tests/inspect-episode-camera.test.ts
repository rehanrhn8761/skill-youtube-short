import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(
  new URL("../scripts/inspect_episode_camera.ts", import.meta.url),
);

function validEpisode() {
  return {
    schemaVersion: "2.0.0",
    episodeId: "camera-cli-test",
    seed: "seed",
    fps: 30,
    width: 1080,
    height: 1920,
    durationMs: 1000,
    wordsFile: "words.json",
    story: {
      title: "Camera CLI test",
      premise: "Camera CLI contract fixture.",
      narrationText: "Camera CLI narration.",
      language: "id-ID",
    },
    shots: [{
      id: "shot-01",
      startMs: 0,
      durationMs: 1000,
      transition: { kind: "cut", durationMs: 0 },
      action: "Camera CLI test action.",
      environmentObjectIds: [],
      characterIds: [],
      camera: [
        {
          offsetMs: 0,
          position: [0, 0, 8],
          lookAt: [0, 1, 0],
          fovDeg: 60,
          rollDeg: 0,
        },
        {
          offsetMs: 1000,
          position: [10, 0, 8],
          lookAt: [0, 1, 0],
          fovDeg: 30,
          rollDeg: 10,
        },
      ],
    }],
    characterCues: [],
    audioCues: [],
    captionCues: [],
    environmentObjects: [],
  };
}

function runCli(episode: unknown, frameList?: string) {
  const directory = mkdtempSync(join(tmpdir(), "episode-camera-cli-"));
  const episodePath = join(directory, "episode.json");
  writeFileSync(episodePath, JSON.stringify(episode));

  try {
    const args = [
      "--experimental-strip-types",
      scriptPath,
      episodePath,
    ];
    if (frameList !== undefined) args.push(frameList);

    return spawnSync(process.execPath, args, {
      cwd: resolve("."),
      encoding: "utf8",
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

test("camera inspection CLI prints requested deterministic poses", () => {
  const result = runCli(validEpisode(), "0,15");

  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.deepEqual(output.samples.map((sample: { frame: number }) => sample.frame), [0, 15]);
  assert.equal(output.samples[0].pose.position[0], 0);
  assert.equal(output.samples[1].pose.position[0], 5);
});

test("camera inspection CLI exits with a useful error for invalid episodes", () => {
  const episode = validEpisode();
  episode.schemaVersion = "invalid";

  const result = runCli(episode);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Cannot compile camera timeline from invalid episode/);
});

test("camera inspection CLI rejects malformed frame lists", () => {
  const result = runCli(validEpisode(), "0,not-a-frame");

  assert.equal(result.status, 1);
  assert.match(result.stderr, /non-negative integers/);
});
