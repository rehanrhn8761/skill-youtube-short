import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ENVIRONMENT_GEOMETRY, resolveEnvironmentGeometry } from "../src/environment/build.ts";
import type { EnvironmentObjectKind } from "../src/environment/build.ts";
import { createWorldConfig } from "../src/environment/world.ts";
import { MATERIALS, materialVariation, seededUnit } from "../src/environment/paint.ts";
import { desaturate, mixColor, skyGradientColor } from "../src/environment/shade.ts";
import { createLightRig } from "../src/environment/lights.ts";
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

test("every supported environment kind resolves to renderer geometry", () => {
  const supportedKinds: EnvironmentObjectKind[] = [
    "ground", "building", "cobblestone-road", "barrel", "crate", "wagon", "trough",
    "hitching-rail", "water-tower", "lamp", "well", "telegraph-pole",
    "fence", "wooden-deck", "grass", "stone-wall", "brick-facade",
    "roof", "wooden-structure", "water",
  ];
  assert.deepEqual(Object.keys(ENVIRONMENT_GEOMETRY).sort(), [...supportedKinds].sort());
  for (const kind of supportedKinds) {
    assert.equal(typeof resolveEnvironmentGeometry(kind), "string");
  }
  assert.equal(resolveEnvironmentGeometry("ground"), "surface");
  assert.throws(() => resolveEnvironmentGeometry("story-specific-unlisted-object"), /unsupported environment object kind/);
  const renderer = readFileSync(new URL("../scripts/render_episode_preview.py", import.meta.url), "utf8");
  const geometryBlock = renderer.match(/GEOMETRIES\s*=\s*\{([^}]+)\}/);
  assert.ok(geometryBlock);
  const rendererGeometries = [...geometryBlock[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]).sort();
  assert.deepEqual(rendererGeometries, [...new Set(Object.values(ENVIRONMENT_GEOMETRY))].sort());
});

test("grade presets remain explicit for render compilation", () => {
  assert.equal(DAY_GRADE.saturation, 1.08);
  assert.equal(GOLDEN_HOUR_GRADE.toneMapping, "neutral");
});
