---
name: animation-production
description: Creates story-driven 2.5D YouTube Shorts episodes and maintains this repository's animation production system. Applies when researching or scripting episodes, planning shots and visuals, designing characters or cameras, implementing deterministic animation, integrating narration, audio and captions, rendering, changing production code, or checking output quality.
---

# Animation production

This is the single operating Skill for the repository. Apply it to every relevant episode, creative, production, and implementation request. The owner should not need to repeat the original prompt or long-form explanations in each conversation.

## Authority and persistent context

- The owner's latest explicit prompt and clarifications define the intended product. Newer clarifications refine or replace older conflicting details.
- The original MASTER_PROMPT v2.0 and the consolidated [production requirements](references/production-requirements.md) preserve the project direction across sessions. Read the production requirements before planning an episode or changing production behavior; do not rely on a short conversation excerpt when the full reference is available.
- The owner's intent takes priority over technical convenience. The agent decides unspecified technical details, but must not silently change the intended result.
- Numeric values described as examples, starting points, or references are adjustable. Do not turn them into hard limits without an explicit requirement or measured reason.
- This Skill defines the agent workflow. `AGENTS.md` and `CLAUDE.md` define repository-wide working rules and must agree with it.
- `schemas/episode.schema.json` is the machine-readable episode data contract; `src/episode/validate.ts` must enforce the same contract.
- The production requirements file is a consolidated technical reference, not an independent source of product decisions. If it conflicts with the latest owner clarification, resolve the conflict and update the reference before relying on it.

Do not ask the owner to repeat requirements already present in the prompt, this Skill, or its references. Ask only when a genuinely essential decision cannot be resolved from that context. Do not leave duplicate rules with different meanings. When changing a contract, update its schema, validator, tests, packaging, and relevant instructions together.

## How the Skill operates

A Skill is the agent's reusable procedure and domain context; it is not the renderer and does not execute by itself. The compatible agent must be able to access the Skill files and the tools or runtime required by the requested work.

For each request:

1. Load this Skill and the relevant production requirements.
2. Identify the requested outcome and the current working mode. Inspect which repository, filesystem, shell, Blender, FFmpeg, network, and file-generation capabilities are actually available; never assume access.
3. Reuse the owner's persistent requirements and the live repository state. Resolve conflicts using the authority order above.
4. Choose the smallest complete next action. Separate creative decisions, structured production data, executable pipeline stages, and verification.
5. Execute only with available tools. If a required capability is absent, produce the useful deliverable that can be completed and state exactly which execution stage remains unavailable.
6. Verify outputs at the level claimed. Planning data is not a render; a smoke preview is not an episode; a successful encode is not proof of visual or audio quality.
7. Report completed work, evidence, remaining gaps, and the next bounded action. Never imply background work continues after the session ends.

The intended production path is: owner request → researched episode plan → narration and shot design → validated episode/timing data → procedural 2D/3D scene construction → deterministic animation and camera → narration/music/SFX/captions → render and mux → technical, visual, and audio QA → final playable MP4 with a report. The path is a target workflow; stages become available only when their implementation and runtime are present and tested.

## 1. Choose the available working mode

### Claude Free chat

- Work from the user's request and the supplied project requirements. Do not assume Claude Code, terminal access, direct repository write access, or background agents.
- Help create the actual episode content: researched premise, story, narration, shot-by-shot storyboard, character and environment directions, sound plan, caption text, and structured production data.
- When file creation is available, create useful deliverables such as an episode brief and structured JSON. Do not return only source code when the user asked for an episode or creative output.
- Keep factual claims sourced. Separate verified facts, interpretation, hypothesis, and dramatization.
- If repository files or GitHub Actions cannot be accessed from the current chat, provide the finished production inputs and clearly state what could not be executed.
- Do not claim a rendered video exists unless an MP4 has actually been produced and checked.

### Repository implementation

- Inspect the live repository before every change. Read this skill, `AGENTS.md`, `CLAUDE.md`, the relevant requirements, source, tests, package scripts, and workflow.
- Research current official documentation for the technology being changed. Prefer primary sources and verify version compatibility.
- Inspect recent workflow runs and identify expensive or failing steps.
- Define one small change, expected behavior, and a test before editing.

## 2. Episode output

When the user asks to make an episode, develop the creative result first, not an explanation of how to code it.

Prepare these production inputs as applicable:

1. Premise and story with a strong opening, escalation, reveal, and ending.
2. Narration written for the requested duration and speaking pace.
3. Shot list with frame timing, camera intent, action, environment, characters, and transitions.
4. Character, prop, lighting, and environment descriptions for each shot.
5. Music and sound-effect cues.
6. Caption text and word timing derived from the actual narration/audio.
7. Structured episode data that the renderer can consume.

Use `schemas/episode.schema.json` as the shared production-data contract. Episode and camera-keyframe timing use milliseconds. `src/episode/camera-adapter.ts` validates and snapshots the camera data once; render-time evaluation maps each integer frame to `frame * 1000 / fps` and interpolates the active shot's millisecond keyframes with the shared smootherstep functions. Do not round each keyframe independently to an integer frame. Shot intervals are start-inclusive and end-exclusive; uncovered frame times are errors. `words.json` is the canonical word-timing source and must be derived from or checked against the actual narration audio. Specialist stages must validate their JSON output against the contract before passing it downstream.

The story decides the locations, architecture, props, characters, weather, time of day, and events. The supplied town image defines visual language only; it does not require every episode to contain its canal, wagon, barrels, or exact street layout.

A production brief, storyboard, JSON file, or still image is not a finished animation. A finished episode requires a rendered MP4 and technical plus visual/audio checks.

## 3. Story and factual accuracy

- Use a clear hook, conflict, stakes, information gap, cause and effect, reveal, and concise ending.
- Match the narration and shot count to the requested duration. Do not pad a story to reach a target.
- For factual stories, research reliable sources and distinguish verified fact, interpretation, hypothesis, and dramatization.
- Never invent sources, quotations, statistics, events, or audio timing.
- The story determines scene content; the visual reference determines style only.

## 4. Environment system

Keep world configuration, geometry, materials, shading, lighting, and final grading in separate modules.

- Use modular geometry and detail that remains visible at final 9:16 resolution.
- Avoid realistic PBR as the dominant style, noisy textures, excessive normal/bump mapping, and unneeded micro-detail.
- Use flat colors, controlled gradients, readable outlines, gentle material variation, and directional shadows.
- Implement only architecture and props requested by the story.
- Procedural material variation must be seeded and deterministic.
- Sun direction, shadows, fog tint, sky gradient, and grading must agree with the selected world time.
- Treat numeric visual values as initial parameters. Inspect renders before tuning or claiming compliance.

## 5. Camera and shot system

Episode camera data is defined per shot:

- `startMs` and `durationMs` define the shot interval.
- `camera` is an ordered list of keyframes. Each keyframe has an `offsetMs` relative to the shot, `position`, `lookAt`, `fovDeg`, and `rollDeg`.
- Keyframe offsets must be strictly increasing and fall within the shot duration. Do not convert them to frame numbers when authoring episode data.
- The camera adapter samples absolute output frames at `frame * 1000 / fps`. Shot intervals are start-inclusive and end-exclusive. A frame not covered by a shot is an error.
- Between keyframes, use the shared smootherstep interpolation. Before the first keyframe and after the last keyframe, hold the nearest endpoint.
- Camera evaluation must depend only on the compiled episode and requested frame. Do not depend on previously rendered frames, wall-clock time, or requestAnimationFrame.
- Avoid unexplained static holds and sudden position/FOV jumps. Choose motivated camera movement for the action and composition of each shot.
- Support dolly, truck, pan, tilt, orbit, crane, push, pull, zoom, whip, and Dutch-angle moves when the story benefits from them.
- Use depth of field only when it supports subject separation and composition.

### Inspect camera data

When a validated episode JSON exists, inspect camera poses before connecting it to a renderer:

```sh
npm run episode:camera -- path/to/episode.json
npm run episode:camera -- path/to/episode.json 0,15,30
```

The command compiles the episode through the production validator and camera adapter, then prints deterministic camera poses for the requested frames. Without an explicit frame list it samples the first and last output frames. A validation or coverage error must be fixed in the episode data; do not bypass the adapter. This command verifies camera data only. It does not render a scene or produce a video.

## 6. Character system and deterministic motion

- Characters are illustrated 2D elements placed in a 3D scene, not realistic 3D humans.
- Preserve proportions, outline, palette, facial construction, costume, and pose across shots.
- Expressions must read from facial shapes and silhouette.
- Derive blink timing, walk cycles, body bob, lean, pose, and accessory motion from integer frame data and seeded character identity.
- Keep feet aligned to the ground, billboard orientation correct, and contact shadows restrained.
- Cache reusable character textures and geometry. Do not rebuild them on every frame.

## 7. Audio, captions, and delivery

- Integrate narration, licensed music, sound effects, and captions as separate, testable stages.
- Keep provider credentials in GitHub Secrets, never in code or logs.
- Primary delivery is vertical 1080x1920, 9:16, MP4/H.264, with AAC audio at 48 kHz where supported.
- Select 30 or 60 FPS based on motion requirements and measured pipeline capability. Use 45–60 seconds as the initial planning target from the owner's original brief, not a hard limit. Let the story, narration, pacing, platform constraints, and measured render capability determine the final duration; do not pad a story to meet the target.
- Loudness, true peak, music level, SFX level, and silence thresholds are measured starting points, not universal constants. Use loudness analysis and listen to the actual mix before setting acceptance limits.
- Captions must match spoken words and timing. Never guess word timings.
- Do not claim audio synchronization until timing is generated from or checked against the actual narration.

## 8. Implementation and verification

For each repository task:

1. Change one bounded module or behavior.
2. Add tests for expected behavior, boundaries, invalid inputs, and determinism.
3. Run `npm test` and relevant static/build checks.
4. Run the relevant render or integration test.
5. Inspect representative rendered frames and listen to audio when applicable.
6. Check the GitHub Actions run for the exact commit.
7. Report changed files, evidence, failures, limitations, and next step.

A stage is complete only when code exists, tests pass, the relevant workflow succeeds, and required visual/audio output has been inspected. A layout data object is not a rendered environment. A smoke-test cube is not a production scene. Metadata is not visual QA.

## 9. Scope and cost

- Prefer open-source tools and the simplest architecture that meets the visual target.
- Measure runner time, memory, and render duration before increasing resolution or scene complexity.
- Keep routine unit tests fast. Run heavy render tests only when needed.
- Do not add Claude API, AI video generation, diffusion, cloud GPU, manual editing steps, or paid services without a demonstrated need and explicit approval.
- Do not create duplicate instructions or unrelated documentation.
