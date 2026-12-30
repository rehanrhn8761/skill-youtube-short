# Repository Guide

## Goal

Build an automated short-animation production engine. The story determines each episode's locations, props, characters, and events. The user's reference image defines the visual language only; do not copy its exact scene into every episode.

## Read before changing code

1. Read this file.
2. Read the relevant source files and tests.
3. Check current GitHub Actions results.
4. For library or rendering decisions, verify current official documentation first.
5. Compare the proposed change with the production requirements supplied by the project owner.

Do not implement from assumptions or copy the full prompt into source comments or documentation.

## Current architecture

- `src/core/`: frame validation and time conversion.
- `src/story/`: shot and story data.
- `src/camera/`: deterministic per-shot camera evaluation and easing.
- `src/environment/`: world presets, material variation, color shading, light direction, object layout, and grading.
- `tests/`: automated tests for deterministic behavior and validation.
- `.github/workflows/check.yml`: unit tests and a Blender/FFmpeg smoke test.

The environment layout is currently data only. It is not yet Three.js geometry or a finished render. The Blender smoke test is only a runtime check, not the production renderer.

## Production rules

- Story requirements decide which environment objects exist in a shot.
- Keep the visual language consistent: stylized illustration, readable silhouettes, controlled flat colors, soft directional shadows, atmospheric depth; avoid realistic PBR as the main look.
- Keep environment, camera, character, audio, caption, and render responsibilities in separate modules.
- Each shot owns its camera path and timing.
- Evaluate animation from integer frame numbers. The same frame and inputs must always produce the same result.
- Do not use requestAnimationFrame, wall-clock timers, or unseeded randomness for rendered animation.
- Use seeded variation for procedural materials and character behavior.
- Do not recreate textures or geometry on every frame; cache reusable assets.
- Keep character feet grounded and use contact shadows to integrate 2D characters with the 3D world.
- Treat supplied numeric visual values as starting targets. Verify them with rendered frames and measurements before calling them final.
- Target output: vertical 9:16, 1080x1920, 30 FPS, 55-70 seconds, H.264 video, AAC 48 kHz, approximately -15 LUFS. Do not claim these targets are met until the output is probed and inspected.

## Change procedure

1. Make one small, coherent change.
2. Add or update tests with the change.
3. Run `npm test`.
4. Run the relevant render or integration check when applicable.
5. Inspect actual output, not only metadata.
6. Report changed files, test results, limitations, and the next step.
7. Never claim a render, test, or workflow succeeded unless its result was checked.

## Code conventions

- TypeScript modules with explicit types.
- Descriptive names and small functions.
- Validate external and configuration data at module boundaries.
- Prefer deterministic pure functions for calculations.
- Avoid duplicate sources of truth and unnecessary dependencies.
- Keep documentation short and factual.
- Never commit API keys, credentials, private data, or generated temporary files.

## Scope boundaries

- Do not rename this repository.
- Do not add Claude API, AI video generation, diffusion models, or cloud GPU requirements without a demonstrated need and explicit approval.
- Do not introduce manual editing steps for the project owner.
- The owner has now explicitly requested a Claude-compatible project skill. Maintain `.claude/skills/animation-production/SKILL.md` as the operational procedure; do not create duplicate skills.
- Do not treat a passing unit test or metadata probe as proof of visual quality.
