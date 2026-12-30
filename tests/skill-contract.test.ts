import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const skill = readFileSync(
  new URL("../.claude/skills/animation-production/SKILL.md", import.meta.url),
  "utf8",
);
const claude = readFileSync(new URL("../CLAUDE.md", import.meta.url), "utf8");
const referencePath = new URL(
  "../.claude/skills/animation-production/references/production-requirements.md",
  import.meta.url,
);

test("Claude skill has valid frontmatter and operational metadata", () => {
  assert.match(skill, /^---\nname: animation-production\ndescription: .+\n---\n/);
  assert.doesNotMatch(skill, /\\\\n\\\\n/);
});

test("skill explicitly supports Claude Free chat without assuming Claude Code", () => {
  assert.match(skill, /Claude Free chat/);
  assert.match(skill, /Do not assume Claude Code/);
  assert.match(skill, /actual episode content/);
  assert.match(skill, /rendered MP4/);
});

test("skill links to the detailed production requirements", () => {
  assert.match(skill, /\[(?:production requirements|Production requirements)\]\(references\/production-requirements\.md\)/);
  assert.ok(readFileSync(referencePath, "utf8").length > 1000);
});

test("project guidance tells Claude to load the skill and requirements", () => {
  assert.match(claude, /\.claude\/skills\/animation-production\/SKILL\.md/);
  assert.match(claude, /production-requirements\.md/);
});
