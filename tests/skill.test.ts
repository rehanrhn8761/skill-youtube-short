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

function parseSkillFrontmatter(content: string) {
  assert.ok(content.startsWith("---\n"), "SKILL.md must start with frontmatter");
  const match = content.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(match, "SKILL.md frontmatter must be delimited");

  const fields = Object.fromEntries(
    match[1].split("\n").map((line) => {
      const separator = line.indexOf(":");
      assert.ok(separator > 0, "Invalid frontmatter line: " + line);
      return [
        line.slice(0, separator).trim(),
        line.slice(separator + 1).trim(),
      ];
    }),
  );

  return { fields, body: content.slice(match[0].length) };
}

const { fields, body } = parseSkillFrontmatter(skill);

test("repository contains one discoverable production Skill", () => {
  const directories = readdirSync(
    new URL("../.claude/skills/", import.meta.url),
    { withFileTypes: true },
  ).filter((entry) => entry.isDirectory()).map((entry) => entry.name);

  assert.deepEqual(directories, ["animation-production"]);
  assert.equal(fields.name, "animation-production");
  assert.ok(fields.name.length <= 64);
  assert.match(fields.name, /^[a-z0-9-]+$/);
  assert.equal(fields.name.startsWith("-") || fields.name.endsWith("-"), false);
  assert.equal(fields.name.includes("--"), false);
  assert.equal(fields.name.includes("claude") || fields.name.includes("anthropic"), false);
  assert.ok(fields.description.length > 0 && fields.description.length <= 1024);
  assert.match(fields.description, /validates|renders/i);
  assert.match(fields.description, /use when/i);
  assert.ok(fields.compatibility.length <= 500);
});

test("Skill separates production requests from pipeline development", () => {
  assert.ok(body.split("\n").length < 100);
  assert.match(body, /## Select the task mode/);
  assert.match(body, /## MODE REPO/);
  assert.match(body, /## MODE PORTABEL/);
  assert.match(body, /Episode request: use production mode\. Do not edit source code/);
  assert.match(body, /improvement request: use development mode/i);
  assert.match(body, /stop with GAGAL/);
  assert.match(body, /Never edit the pipeline for an episode request/);
});

test("documented repository commands exist in package scripts", () => {
  assert.match(body, /npm run episode:camera/);
  assert.match(body, /npm run episode:preview/);
  assert.match(body, /npm test/);
  assert.match(packageJson.scripts.test, /node .*test/);
  assert.match(packageJson.scripts["episode:camera"], /inspect_episode_camera\.ts/);
  assert.match(packageJson.scripts["episode:preview"], /render_episode_preview\.ts/);
});

test("referenced production requirements exist and are read on demand", () => {
  assert.ok(requirements.length > 0);
  assert.match(body, /references\/production-requirements\.md/);
  assert.match(body, /when making story, visual, camera/);
});

test("Skill states current preview limits and final-output checks", () => {
  assert.match(body, /silent environment-and-camera preview/);
  assert.match(body, /Characters, narration, music, sound effects, captions, and final mastering are not implemented/);
  assert.match(body, /H\.264 metadata/);
  assert.match(body, /successful full-file decode/);
  assert.match(body, /final audio have been inspected/);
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
