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
const requirements = await readFile(
  new URL(
    "../.claude/skills/animation-production/references/production-requirements.md",
    import.meta.url,
  ),
  "utf8",
);

const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/);
const name = frontmatter?.[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
const description = frontmatter?.[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();

test("animation skill metadata follows the supported discovery format", () => {
  assert.ok(frontmatter, "SKILL.md must have YAML frontmatter");
  assert.ok(name, "Skill name is required");
  assert.match(name, /^[a-z0-9][a-z0-9-]*$/);
  assert.ok(name.length <= 64);
  assert.ok(!["anthropic", "claude"].some((word) => name.includes(word)));
  assert.ok(description, "Skill description is required");
  assert.ok(description.length <= 1024);
  assert.doesNotMatch(description, /[<>]/);
  assert.match(description, /YouTube Shorts/);
  assert.match(description, /Applies when/);
  assert.match(description, /rendering/);
});

test("animation skill stays within the recommended instruction length", () => {
  assert.ok(skill.split("\n").length < 500);
});

test("animation skill links directly to its production requirements", () => {
  assert.match(
    skill,
    /\[(?:production requirements|Production requirements)\]\(references\/production-requirements\.md\)/,
  );
  assert.match(requirements, /^## Contents/m);
  for (const heading of [
    "## Product intent and operating model",
    "## 1. Story and visual direction",
    "## 2. Environment",
    "## 3. Camera and shot system",
    "## 4. Character system",
    "## 5. Character/environment integration",
    "## 6. Outline and post-processing",
    "## 7. Determinism and frame timing",
    "## 8. Audio, word timing, and production",
    "## 9. Quality gates",
  ]) {
    assert.ok(requirements.includes(heading), `Missing reference section: ${heading}`);
  }
});

test("animation skill supports Claude Free without requiring Claude Code", () => {
  assert.match(skill, /Claude Free chat/);
  assert.match(skill, /Do not assume Claude Code/);
  assert.match(guidance, /Claude Free use/);
});

test("animation skill distinguishes production inputs from a finished MP4", () => {
  assert.match(
    skill,
    /A production brief, storyboard, JSON file, or still image is not a finished animation/,
  );
  assert.match(
    skill,
    /Do not claim a rendered video exists unless an MP4 has actually been produced and checked/,
  );
});

test("project documentation contains no malformed newline escape or bold formatting", () => {
  for (const content of [skill, guidance, requirements]) {
    assert.equal(content.includes("\\n\\n"), false);
    assert.equal(content.includes("**"), false);
  }
});
