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
- `src/story/`: legacy frame-based shot and story data.
- `src/camera/`: camera pose types and shared deterministic easing.
- `src/episode/`: episode contract validation and the canonical millisecond-to-frame camera adapter.
- `src/environment/`: world presets, material variation, color shading, light direction, object layout, and grading.
- `tests/`: automated tests for deterministic behavior and validation.
- `.github/workflows/check.yml`: unit tests and a Blender/FFmpeg smoke test.

The environment layout is currently data only. It is not yet Three.js geometry or a finished render. The Blender environment preview is an early integration test, not the finished production renderer. Its scene is a test fixture and must not become a mandatory episode template.

## Production rules

- Story requirements decide which environment objects exist in a shot.
- Keep the visual language consistent: stylized illustration, readable silhouettes, controlled flat colors, soft directional shadows, atmospheric depth; avoid realistic PBR as the main look.
- Keep environment, camera, character, audio, caption, and render responsibilities in separate modules.
- Episode camera data stays in milliseconds; compile it once through `src/episode/camera-adapter.ts` and evaluate it from integer frame timestamps. Do not independently round keyframes or accumulate time conversions.
- Evaluate animation from integer frame numbers. The same frame and inputs must always produce the same result.
- Do not use requestAnimationFrame, wall-clock timers, or unseeded randomness for rendered animation.
- Use seeded variation for procedural materials and character behavior.
- Do not recreate textures or geometry on every frame; cache reusable assets.
- Keep character feet grounded and use contact shadows to integrate 2D characters with the 3D world.
- Treat supplied numeric visual values as starting targets. Verify them with rendered frames and measurements before calling them final.
- Primary delivery is vertical 9:16 for YouTube Shorts, with mobile readability and Shorts UI safe areas prioritized.
- Resolution, frame rate, duration, loudness, bitrate, caption timing, and visual-change intervals are configurable production targets, not fixed requirements. Choose them from story needs, narration timing, platform constraints, render performance, and measured output.
- Keep `words.json` as the canonical word-level timing source when audio timing is implemented. Never fabricate timestamps.
- Do not claim delivery targets are met until the MP4 is probed, decoded, and visually and audibly inspected.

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
