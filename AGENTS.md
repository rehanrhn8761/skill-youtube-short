# Repository rules

## Purpose

Build one Claude-compatible Agent Skill backed by a real, repeatable animation production engine. The intended delivery is a story-driven vertical MP4, not a storyboard or a smoke-test video.

## Before changing code

1. Read this file and the relevant Skill instructions.
2. Inspect the current branch, source, tests, scripts, and workflow.
3. Check recent CI results for the current branch.
4. Verify official documentation when a technical choice depends on current tool behavior.
5. Make one bounded change and define how it will be tested.

## Architecture

- `.claude/skills/animation-production/`: the single production Skill and its focused requirements reference.
- `schemas/`: machine-readable production contracts.
- `src/episode/`: episode validation and compilation adapters.
- `src/camera/`: deterministic camera types and interpolation.
- `src/environment/`: procedural environment configuration and rendering data.
- `src/story/`: story and shot structures.
- `scripts/`: executable production and inspection commands.
- `tests/`: automated behavior and contract tests.
- `.github/workflows/`: CI, packaging, and render checks.

The current Blender environment render is a smoke test, not the final episode renderer. Do not present it as a completed production pipeline.

## Invariants

- The story decides scene content; visual references guide quality and technique, not copied scenes.
- Episode camera times and keyframe offsets are milliseconds. Compile through `src/episode/camera-adapter.ts`; do not independently round timestamps to frames.
- Rendered state is deterministic from frame number and seed. No wall-clock animation or unseeded randomness.
- Keep schema, validator, runtime, tests, packaging, and Skill instructions consistent.
- Keep modules focused and avoid duplicate sources of truth.
- Do not add paid services, external AI models, cloud GPU dependencies, or manual editing requirements without a demonstrated need and approval.

## Verification

- Run `npm test` for code and contract changes.
- Run the relevant script or render check.
- Inspect actual output when changing visual or audio behavior.
- Check CI for the exact commit.
- Report what changed, what passed, what remains unverified, and the next step. Never invent test results or claim an uninspected MP4 is complete.

## Style

Keep documentation short, practical, and factual. Do not use bold formatting. Do not copy long prompts into source files. Use them to derive concise requirements and executable behavior.
