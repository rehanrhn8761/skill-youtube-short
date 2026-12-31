import test from "node:test";
import assert from "node:assert/strict";
import { ENVIRONMENT_GEOMETRY } from "../src/environment/build.ts";
import { readFileSync } from "node:fs";

const schema = JSON.parse(
  readFileSync(new URL("../schemas/episode.schema.json", import.meta.url), "utf8"),
) as {
  $schema: string;
  type: string;
  additionalProperties: boolean;
  required: string[];
  properties: Record<string, { const?: unknown; enum?: unknown[] }>;
  $defs: Record<string, { required?: string[]; properties?: Record<string, unknown> }>;
};

test("episode contract is a strict JSON Schema 2020-12 object", () => {
  assert.equal(schema.$schema, "https://json-schema.org/draft/2020-12/schema");
  assert.equal(schema.type, "object");
  assert.equal(schema.additionalProperties, false);
});

test("schema delegates cross-record timeline invariants to the semantic validator", () => {
  assert.match(schema.$comment, /Cross-record timeline coverage, ordering, and shot reference integrity/);
  assert.match(schema.$comment, /src\/episode\/validate\.ts/);
});

test("episode contract keeps mobile output and words.json canonical", () => {
  assert.equal(schema.properties.width.const, 1080);
  assert.equal(schema.properties.height.const, 1920);
  assert.equal(schema.properties.wordsFile.const, "words.json");
  assert.deepEqual(schema.properties.fps.enum, [24, 30, 60]);
});

test("episode contract includes story metadata and per-shot production context", () => {
  assert.ok(schema.required.includes("story"));
  assert.deepEqual(schema.$defs.story.required, ["title", "premise", "narrationText", "language"]);
  for (const key of ["action", "environmentObjectIds", "characterIds"]) {
    assert.ok(schema.$defs.shot.required?.includes(key), key + " must be required");
  }
  assert.equal(schema.$defs.shot.properties?.environmentObjectIds !== undefined, true);
  assert.equal(schema.$defs.shot.properties?.characterIds !== undefined, true);
});

test("episode contract covers shots, camera, character, audio, and captions", () => {
  for (const key of ["shots", "characterCues", "audioCues", "captionCues"]) {
    assert.ok(schema.required.includes(key), key + " must be required");
  }
  assert.ok(schema.$defs.shot.required?.includes("camera"));
  assert.ok(schema.$defs.cameraKeyframe.required?.includes("offsetMs"));
  assert.ok(schema.$defs.characterCue.required?.includes("expression"));
  assert.ok(schema.$defs.audioCue.required?.includes("kind"));
  assert.ok(schema.$defs.captionCue.required?.includes("wordStartIndex"));
});

test("schema requires zero duration when a transition kind is cut", () => {
  const transition = schema.$defs.shot.properties?.transition as {
    allOf?: Array<{
      if?: {
        required?: string[];
        properties?: { kind?: { const?: string } };
      };
      then?: {
        properties?: { durationMs?: { const?: number } };
      };
    }>;
  };

  assert.ok(
    transition.allOf?.some(
      (rule) =>
        rule.if?.required?.includes("kind") === true &&
        rule.if.properties?.kind?.const === "cut" &&
        rule.then?.properties?.durationMs?.const === 0,
    ),
  );
});

test("all timeline event definitions use millisecond fields", () => {
  for (const [name, required] of [
    ["shot", ["startMs", "durationMs"]],
    ["cameraKeyframe", ["offsetMs"]],
    ["characterCue", ["atMs"]],
    ["audioCue", ["startMs", "endMs"]],
    ["captionCue", ["startMs", "endMs"]],
  ] as const) {
    for (const field of required) {
      assert.ok(schema.$defs[name].required?.includes(field), name + "." + field);
    }
  }
});

test("environment kind schema matches runtime catalog", () => {
  const kind = schema.$defs.environmentObject.properties?.kind as { enum?: string[] };
  assert.deepEqual([...(kind.enum ?? [])].sort(), Object.keys(ENVIRONMENT_GEOMETRY).sort());
});

test("world time-of-day settings are optional but constrained", () => {
  const world = schema.properties.world as {
    required?: string[];
    properties?: { timeOfDay?: { enum?: string[] } };
    additionalProperties?: boolean;
  };
  assert.ok(world);
  assert.equal(world.additionalProperties, false);
  assert.deepEqual(world.required, ["timeOfDay"]);
  assert.deepEqual(world.properties?.timeOfDay?.enum, ["day", "golden-hour"]);
});
