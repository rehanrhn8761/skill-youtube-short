import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const skill = await readFile(
  new URL("../.claude/skills/animation-production/SKILL.md", import.meta.url),
  "utf8",
);
const guidance = await readFile(
  new URL("../CLAUDE.md", import.meta.url),
  "utf8",
);
const requirementsPath = new URL(
  "../.claude/skills/animation-production/references/production-requirements.md",
  import.meta.url,
);

test("animation skill has valid frontmatter and a useful trigger description", () => {
  assert.match(skill, /^---\nname: animation-production\ndescription: .+\n---\n/);
});

test("animation skill links to its production requirements", async () => {
  assert.match(skill, /\[(?:production requirements|Production requirements)\]\(references\/production-requirements\.md\)/);
  await assert.doesNotReject(readFile(requirementsPath, "utf8"));
});

test("animation skill supports Claude Free without requiring Claude Code", () => {
  assert.match(skill, /Claude Free chat/);
  assert.match(skill, /Do not assume Claude Code/);
  assert.match(guidance, /Claude Free use/);
});

test("animation skill distinguishes production inputs from a finished MP4", () => {
  assert.match(skill, /A production brief, storyboard, JSON file, or still image is not a finished animation/);
  assert.match(skill, /Do not claim a rendered video exists unless an MP4 has actually been produced and checked/);
});

test("project instructions contain no malformed newline escape or bold formatting", () => {
  for (const content of [skill, guidance]) {
    assert.equal(content.includes("\\n\\n"), false);
    assert.equal(content.includes("**"), false);
  }
});
