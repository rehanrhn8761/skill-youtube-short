import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

const skill = read("../.claude/skills/animation-production/SKILL.md");
const requirements = read("../.claude/skills/animation-production/references/production-requirements.md");
const claude = read("../CLAUDE.md");
const agents = read("../AGENTS.md");
const packageJson = JSON.parse(read("../package.json")) as {
  scripts: Record<string, string>;
};

test("repository contains one discoverable production Skill", () => {
  const directories = readdirSync(
    new URL("../.claude/skills/", import.meta.url),
    { withFileTypes: true },
  ).filter((entry) => entry.isDirectory()).map((entry) => entry.name);

  assert.deepEqual(directories, ["animation-production"]);
  assert.match(skill, /^---\nname: animation-production\ndescription: .+\ncompatibility: .+\n---\n/);
});

test("Skill is a short operating procedure with real executable commands", () => {
  assert.ok(skill.split("\n").length < 90);
  assert.match(skill, /npm test/);
  assert.match(skill, /npm run episode:camera/);
  assert.match(skill, /npm run episode:preview/);
  assert.match(packageJson.scripts["episode:preview"], /render_episode_preview\.ts/);
  assert.match(skill, /material families, seeded color variation, day\/golden-hour world settings/i);
  assert.match(skill, /does not yet render characters, narration, music, sound effects, or captions/);
  assert.match(skill, /In the source repository, read `AGENTS\.md`/);
  assert.match(skill, /portable package/);
});

test("production requirements retain adaptive story and reference rules", () => {
  for (const phrase of [
    "Indonesian is the default narration and subtitle language",
    "45–60 seconds is a planning reference, not a limit",
    "Do not cap duration, shots, scenes, characters, props, or effects arbitrarily",
    "The episode's story always decides where the character is",
    "RicksClips",
    "words.json",
  ]) {
    assert.ok(requirements.includes(phrase), "Missing requirement: " + phrase);
  }
  assert.match(requirements, /Do not copy distinctive character designs/);
});

test("repository guidance has separate entry, architecture, and procedure roles", () => {
  assert.match(claude, /AGENTS\.md/);
  assert.match(claude, /animation-production\/SKILL\.md/);
  assert.match(agents, /## Architecture/);
  assert.match(agents, /## Invariants/);
  assert.doesNotMatch(claude, /Claude Free use|Production requirements/);
});

test("project markdown remains free of bold formatting", () => {
  for (const content of [skill, requirements, claude, agents]) {
    assert.equal(content.includes("**"), false);
  }
});
