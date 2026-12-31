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
      return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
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
  assert.match(fields.description, /inspect|validate|render/i);
  assert.match(fields.description, /use when/i);
  assert.ok(fields.compatibility.length <= 500);
});

test("Skill gives executable episode inspection and preview steps", () => {
  assert.ok(body.split("\n").length < 80);
  assert.match(body, /npm run episode:camera/);
  assert.match(body, /npm run episode:preview/);
  assert.match(body, /full-file decode/);
  assert.match(body, /representative frames/);
  assert.doesNotMatch(body, /MODE REPO|MODE PORTABEL|Select the task mode/);
  assert.doesNotMatch(body, /Repository or Skill improvement request/);
});

test("documented commands exist in package scripts", () => {
  assert.match(packageJson.scripts["episode:camera"], /inspect_episode_camera\.ts/);
  assert.match(packageJson.scripts["episode:preview"], /render_episode_preview\.ts/);
});

test("Skill states current renderer capability without overclaiming", () => {
  assert.match(body, /procedural starter character rig/);
  assert.match(body, /driven by `characterCues`/);
  assert.match(body, /not the final project character design/);
  assert.match(body, /Audio, narration, music, sound effects, captions, and final mastering are not rendered/);
  assert.match(body, /preview is not a finished animated episode/);
  assert.match(body, /Do not claim those stages are complete/);
});

test("Skill applies originality review before creative production", () => {
  assert.match(body, /originality gate/i);
  assert.match(body, /develop.*independently/i);
  assert.match(body, /recognizable similarities/i);
  assert.match(body, /do not report an unperformed review as passed/i);
});

test("production requirements prohibit recognizable imitation", () => {
  assert.match(requirements, /## Originality gate/);
  assert.match(requirements, /You see/);
  assert.match(requirements, /same ordered sequence/i);
  assert.match(requirements, /character design/i);
  assert.match(requirements, /caption typography/i);
  assert.match(requirements, /audio motif/i);
  assert.match(requirements, /similarity review/i);
  assert.match(requirements, /Automated tests.*cannot prove creative originality/i);
});

test("Skill connects supplied references to independent production decisions", () => {
  assert.match(body, /supplied character images.*project-character input/);
  assert.match(body, /episode story determines the scene and setting/);
  assert.match(body, /never use a character from a reference video as a design target/);
  assert.ok(requirements.includes("words.json"));
});

test("repository guidance has separate entry, architecture, and procedure roles", () => {
  assert.match(claude, /AGENTS\.md/);
  assert.match(claude, /animation-production\/SKILL\.md/);
  assert.match(agents, /## Architecture/);
  assert.match(agents, /## Invariants/);
  assert.match(agents, /mandatory originality gate/);
});

test("project markdown remains free of bold formatting", () => {
  for (const content of [skill, requirements, claude, agents]) {
    assert.equal(content.includes("**"), false);
  }
});
