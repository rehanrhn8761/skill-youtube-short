import test from "node:test";
import assert from "node:assert/strict";
import { createWorldConfig } from "../src/environment/world.ts";
import { MATERIALS, materialVariation, seededUnit } from "../src/environment/paint.ts";
import { desaturate, mixColor, skyGradientColor } from "../src/environment/shade.ts";
import { createLightRig } from "../src/environment/lights.ts";
import { buildEnvironment } from "../src/environment/build.ts";
import { DAY_GRADE, GOLDEN_HOUR_GRADE } from "../src/environment/grade.ts";

test("world presets preserve specified day and golden-hour values", () => {
  const day = createWorldConfig("test-day", "day");
  const gold = createWorldConfig("test-gold", "golden-hour");
  assert.equal(day.palette.sky, "#3e7fd2");
  assert.equal(day.palette.fogFar, 420);
  assert.equal(gold.palette.horizon, "#8a6f8a");
  assert.equal(gold.palette.sunElevationDeg, 7);
  assert.deepEqual(day.buildingHeights, [7, 8.4, 9.8]);
});

test("procedural material variation is seeded and bounded", () => {
  const world = createWorldConfig("street-a", "day");
  const material = MATERIALS.cobblestone;
  const a = materialVariation(material, world, "shot-01", 4);
  assert.equal(a, materialVariation(material, world, "shot-01", 4));
  assert.ok(Math.abs(a) <= material.variation);
  assert.notEqual(seededUnit("stable", 0), seededUnit("stable", 1));
});

test("shade functions return controlled colors", () => {
  assert.equal(mixColor("#000000", "#ffffff", 0.5), "#808080");
  assert.match(desaturate("#cc5533", 0.35), /^#[0-9a-f]{6}$/);
  assert.equal(skyGradientColor("#000000", "#ffffff", 0), "#000000");
  assert.equal(skyGradientColor("#000000", "#ffffff", 90), "#ffffff");
});

test("sun direction is derived from world sun angles", () => {
  const rig = createLightRig(createWorldConfig("day", "day"));
  const length = Math.hypot(rig.sunDirection.x, rig.sunDirection.y, rig.sunDirection.z);
  assert.ok(Math.abs(length - 1) < 1e-10);
  assert.equal(rig.keyColor, "#FFB36B");
});

test("environment layout contains only objects required by the story", () => {
  const layout = buildEnvironment({
    seed: "canal-story",
    requiredObjects: ["building", "cobblestone-road", "water"],
  });
  assert.deepEqual(layout.objects.map((item) => item.kind), [
    "building", "cobblestone-road", "water",
  ]);
  assert.equal(layout.objects[2].material, "water");
  assert.deepEqual(layout.objects[0].position, [-5, 3.5, -8]);
  assert.deepEqual(layout.objects[1].position, [0, 0, 0]);
  assert.deepEqual(layout.objects[2].position, [0, 0.025, -15]);

  const reordered = buildEnvironment({
    seed: "canal-story",
    requiredObjects: ["water", "building", "cobblestone-road"],
  });
  const positionsByKind = (objects: typeof layout.objects) =>
    Object.fromEntries(objects.map((item) => [item.kind, item.position]));
  assert.deepEqual(positionsByKind(reordered.objects), positionsByKind(layout.objects));
  assert.throws(() => buildEnvironment({ seed: "", requiredObjects: [] }), RangeError);
  assert.throws(() => buildEnvironment({
    seed: "duplicate",
    requiredObjects: ["barrel", "barrel"],
  }), RangeError);
});

test("grade targets are explicit", () => {
  assert.equal(DAY_GRADE.saturation, 1.08);
  assert.equal(GOLDEN_HOUR_GRADE.toneMapping, "neutral");
});
