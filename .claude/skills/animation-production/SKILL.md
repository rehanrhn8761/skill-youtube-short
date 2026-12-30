---
name: animation-production
description: Build, test, and improve this repository's deterministic story-driven 2.5D animation pipeline. Use when changing story structure, environment, characters, camera, animation, audio, captions, rendering, or production QA.
---

# Animation production

Follow the repository's `CLAUDE.md` rules. This skill is an implementation procedure, not a replacement for the user's production brief.

## Required sequence

1. Inspect the repository tree, relevant source files, tests, package scripts, and latest workflow runs.
2. Read the user's applicable production requirements. Preserve the distinction between story content and the supplied visual-style reference.
3. Research the relevant current official documentation before choosing APIs or changing dependencies. Record the source and version used.
4. Define one small implementation target and its acceptance tests.
5. Implement only that target. Reuse existing modules and avoid parallel systems.
6. Add or update tests for normal behavior, boundary cases, invalid input, and determinism.
7. Run the repository test command. Inspect the workflow for the exact commit.
8. For visual features, render representative frames and inspect them. Check silhouettes, composition, lighting, camera motion, flicker, and frame reproducibility.
9. Report verified results separately from pending or untested work.

## Production invariants

- Story requirements determine the scene layout and required objects. Never force the reference town into unrelated stories.
- Use the reference image to guide visual language: stylized architecture, palette, outlines, materials, lighting, and depth.
- Every shot owns its camera data and timing.
- Frame number is the source of truth for camera, characters, expressions, procedural motion, effects, and captions.
- Use seeded procedural variation. Re-rendering a frame must not change its result.
- Keep character scale, ground contact, baseline, billboard orientation, and contact shadows consistent.
- Audio word timing must drive captions and synchronized reactions when the audio pipeline is implemented.
- Target delivery is vertical 1080x1920 at 30 FPS, 55-70 seconds, H.264 video and AAC 48 kHz audio. Treat loudness near -15 LUFS as a measured target, not an assumed result.
- Treat all supplied numeric visual values as starting parameters. Validate them against rendered frames and measurements.

## Completion gate

A stage is complete only when its code exists, tests pass, the relevant workflow succeeds, and any visual or audio output required by that stage has been inspected. Do not mark planned, stubbed, or metadata-only work as production-ready.
