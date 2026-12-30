---
name: animation-production
description: Build and verify this repository's automated story-driven 2.5D animation system. Use for environment, characters, camera, deterministic animation, narration, audio, captions, rendering, testing, and production workflow changes.
---

# Animation production

Follow `AGENTS.md` and `CLAUDE.md`. This skill tells the agent how to implement and verify the system. It is not a copy of the owner's full prompt.

## 1. Before every change

1. Read this skill and `AGENTS.md`.
2. Read references/production-requirements.md and inspect the current tree, relevant source, tests, package scripts, and workflow.
3. Treat references/production-requirements.md as the checked-in technical acceptance reference. Read applicable owner requirements from the conversation and reconcile newer corrections. Preserve constraints and distinguish requirements from starting values.
4. Search current official documentation for the technology/API being changed. Prefer primary documentation (Three.js, Remotion, FFmpeg, GitHub Actions, audio/TTS provider). Check version compatibility and cite or record the source in the change report.
5. Inspect recent workflow runs and identify expensive or failing steps.
6. Define one small change, its expected behavior, and the test that proves it.

Do not infer repository state from an old report. Re-read the live branch.

Before implementing a production stage, read its complete section in references/production-requirements.md. The reference is an acceptance specification, not permission to claim unimplemented features. Implement requirements in code and tests.\n\n## 2. Story controls the scene

- The story decides the location, architecture, props, characters, weather, time of day, and events for each shot.
- The supplied town image is a visual-language reference only. It does not require every episode to contain its canal, wagon, barrels, or exact street layout.
- Preserve its intended illustrated visual language: stylized 3D space, illustrated surfaces, clear silhouettes, controlled palette, readable depth, directional light, soft shadows, and 2D character design.
- Build environments from story requirements. Do not add objects merely to imitate the reference.
- Factual stories require research and separation of verified fact, interpretation, hypothesis, and dramatization. Never invent sources or statistics.

## 3. Environment system

Keep world configuration, geometry, materials, shading, lighting, and final grading in separate modules.

- Use modular geometry and detail that remains visible at final 9:16 resolution.
- Avoid realistic PBR as the dominant style, noisy textures, excessive normal/bump mapping, and unneeded micro-detail.
- Use flat colors, controlled gradients, readable outlines, gentle material variation, and directional shadows.
- Implement story-requested architecture and props only. Candidate modules include buildings, facades, plinths, cornices, windows, sills, hoods, doors, steps, chimneys, roofs, roads, grass, stone walls, wood structures, water, barrels, crates, wagons, lamps, wells, fences, and poles.
- Initial building heights: 7 m, 8.4 m, and 9.8 m.
- Initial palette targets: day sky #3e7fd2, horizon #b8d0ec; golden-hour sky #ffc47c, horizon #8a6f8a; key light #FFB36B; sun disc #ffcf9e.
- Initial day sun: azimuth 75°, elevation 48°, fog 25–420 m. Golden hour: azimuth 6°, elevation 7°, fog 20–360 m.
- Initial stone desaturation: 35%. Deck chroma target: 51–58%.
- Procedural material variation must be seeded and subtle. The same seed and object index must produce the same result.
- Sun direction, shadows, fog tint, sky gradient, and grading must agree with the selected world time.
- Treat all numeric values as initial parameters. Measure and inspect renders before tuning or claiming compliance.

## 4. Camera and shot system

- Store shot timing and camera data with the story. Each shot owns its start frame, duration, cut/transition, position, look target, FOV, and roll.
- Evaluate camera pose directly from the requested frame. Do not depend on previous frames, wall-clock time, or requestAnimationFrame.
- Use smootherstep: 6t^5 - 15t^4 + 10t^3.
- Initial glide target: 18–40 frames. Hold creep: 0.15–0.35% per frame. Punch: about 0.6% per frame.
- Avoid unexplained static holds and sudden position/FOV jumps.
- Support motivated dolly, truck, pan, tilt, orbit, crane, push, pull, zoom, whip, and Dutch-angle moves as needed by the shot.
- Initial lens references: wide 24–28 mm, medium 38 mm, close 50–65 mm, extreme close-up 85 mm or more.
- Crash zoom reference: FOV 50° to 35° over about 20 frames.
- Use depth of field only when it supports subject separation and composition.
- Foreground, subject, and background must remain legible. Do not cover story-critical subjects with props.

## 5. Character system and world integration

- Keep character drawing, cast definitions, Three.js integration, and card shading separate.
- Characters are illustrated 2D elements placed in the 3D scene, not fully realistic 3D humans.
- Preserve consistent proportions, outline, palette, facial construction, costume, and pose across shots.
- Expressions must read from facial shapes and silhouette, not color changes alone.
- Blink timing and all character motion must be deterministic and seeded per character.
- Derive walk cycles, body bob, lean, pose, expression, and accessory motion from integer frame data.
- Keep feet aligned to the ground, baseline and scale consistent, billboard orientation correct, and contact shadows visible but restrained.
- Cache reusable character textures and geometry. Do not rebuild them on every frame.

## 6. Deterministic animation and timing

- Frame number is the single source of truth for camera, character, expression, blink, body motion, environment motion, effects, transitions, and captions.
- The same frame and same inputs must always produce the same output, even when frames render out of order.
- Use seeded pseudo-random functions only; never use unseeded Math.random for rendered state.
- When Remotion is introduced, use its frame-based APIs such as `useCurrentFrame` and `interpolate`. When using Three.js, keep scene evaluation deterministic and avoid a second clock.
- `words.json` is the planned canonical word-timing source. Each word has `word`, `start`, and `end`. Validate monotonic timing and use it to synchronize captions, camera cues, reactions, and effects.
- Do not claim audio synchronization until timing is generated from or checked against the actual narration.

## 7. Audio, captions, and final delivery

- Integrate narration, licensed music, sound effects, and captions as separate, testable stages.
- Avoid unlicensed audio assets. Keep provider credentials in GitHub Secrets, never in code or logs.
- Target vertical 1080x1920, 9:16, 30 FPS, 55–70 seconds, MP4/H.264, AAC 48 kHz, and approximately -15 LUFS.
- Treat these as delivery targets, not proof. Use FFprobe and loudness analysis, then inspect the actual video and audio.
- Captions must match the spoken words and timing. Never generate word timings by guessing.

## 8. Implementation and verification

For each task:

1. Change one bounded module or behavior.
2. Add tests for expected behavior, boundaries, invalid inputs, and determinism.
3. Run `npm test` and relevant static/build checks.
4. Run the relevant render or integration test.
5. Inspect representative rendered frames and listen to audio when applicable.
6. Check the GitHub Actions run for the exact commit.
7. Report files changed, evidence, failures, limitations, and next step.

A stage is complete only when code exists, tests pass, relevant workflow succeeds, and required visual/audio output has been inspected. A layout data object is not a rendered environment. A smoke-test cube is not a production scene. Metadata is not visual QA.

## 9. Scope and cost

- Prefer open-source tools and the simplest architecture that meets the visual target.
- Measure runner time, memory, and render duration before increasing resolution or scene complexity.
- Keep routine unit tests fast. Run heavy Blender/render tests only when explicitly needed or manually dispatched.
- Do not add Claude API, AI video generation, diffusion, cloud GPU, manual editing steps, or new paid services without a demonstrated need and explicit approval.
- Do not create duplicate instructions or unrelated documentation.
