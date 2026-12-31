# Repository rules

## Purpose

Build one Claude-compatible Agent Skill backed by a repeatable animation production engine. The target is a story-driven vertical MP4.

## Before changing code

1. Read this file and the production Skill.
2. Inspect the branch, relevant source, tests, scripts, and workflow.
3. Check CI for the current commit.
4. Verify official documentation when a technical choice depends on current tool behavior.
5. Make one bounded change and define its test.

## Architecture

- `.claude/skills/animation-production/`: the single Skill and focused production requirements.
- `schemas/`: machine-readable episode contract.
- `src/episode/`: episode validation, camera compilation, and render manifest.
- `src/camera/`: camera types and deterministic interpolation.
- `src/environment/`: geometry catalog, material families, world presets, lighting, shading, and grade.
- `src/story/`: story and shot structures.
- `scripts/`: executable camera inspection and Blender preview commands.
- `tests/`: unit, contract, and preview-manifest tests.
- `.github/workflows/`: tests, Skill packaging, and Blender preview integration.

The Blender preview renders geometry selected from episode environment objects and a procedural starter character rig driven by per-frame character cues. World settings, material variation, camera poses, character states, and grading are compiled by TypeScript before Blender receives the render manifest. Audio/caption composition is not yet connected.

## Invariants

- Story data decides scene content. Apply the mandatory originality gate in `.claude/skills/animation-production/references/production-requirements.md`; references may guide broad craft principles but never provide a creative template.
- Episode camera times and keyframe offsets use milliseconds. Compile and evaluate them through the episode camera adapter.
- Rendered state is derived from frame number and seed, never wall-clock time or unseeded randomness.
- Keep schema, validator, runtime, tests, Skill packaging, and instructions consistent.
- Keep each module focused. Do not add documentation, dependencies, or duplicate instructions without a concrete use.

## Verification

- Run `npm test` for code and contract changes.
- Run the relevant script or render check.
- Inspect rendered output for visual changes.
- Check CI for the exact commit.
- Report actual changes, results, unverified behavior, and remaining work. Never invent test results or claim an uninspected MP4 is complete.

## Style

Keep documentation short, practical, and factual. Do not use bold formatting or copy long prompts into files. Convert owner specifications into concise requirements and executable behavior.
