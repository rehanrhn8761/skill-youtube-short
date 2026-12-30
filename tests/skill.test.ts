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

test("Skill metadata follows Agent Skills naming and description rules", () => {
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/);
  const name = frontmatter?.[1].match(/^name:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const description = frontmatter?.[1].match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? "";

  assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(name.length <= 64);
  assert.ok(description.length > 0 && description.length <= 1024);
  assert.match(description, /Use for/);
});

test("Skill is a short operating procedure with real repository commands", () => {
  assert.ok(skill.split("\n").length < 100);
  assert.match(skill, /npm test/);
  assert.match(skill, /npm run episode:camera/);
  assert.match(skill, /scripts\//);
  assert.match(packageJson.scripts["episode:camera"], /inspect_episode_camera\.ts/);
  assert.match(skill, /do not describe it as an existing capability/i);
});

test("production requirements preserve the owner's adaptive creative direction", () => {
  for (const phrase of [
    "Indonesian is the default narration and subtitle language",
    "45–60 seconds is a planning reference, not a limit",
    "Do not cap duration, shots, scenes, characters, props, or effects arbitrarily",
    "The episode's story always decides where the character is",
    "words.json",
    "RicksClips",
  ]) {
    assert.ok(requirements.includes(phrase), "Missing requirement: " + phrase);
  }
  assert.ok(requirements.split("\n").length < 100);
});

test("reference video rules guide quality without prescribing copies", () => {
  assert.match(requirements, /Do not copy distinctive character designs/);
  assert.match(requirements, /A reference provides techniques and quality goals, not a template/);
});

test("root guidance has separate, non-duplicated responsibilities", () => {
  assert.match(claude, /Read .*AGENTS\.md/);
  assert.match(claude, /animation-production\/SKILL\.md/);
  assert.match(agents, /## Architecture/);
  assert.match(agents, /## Invariants/);
  assert.doesNotMatch(claude, /Claude Free use|Production requirements/);
});

test("project markdown stays free of bold formatting", () => {
  for (const content of [skill, requirements, claude, agents]) {
    assert.equal(content.includes("**"), false);
  }
});
