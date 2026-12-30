---
name: animation-production
description: Produces story-driven 2.5D animated Shorts and operates this repository's production pipeline. Use for episode research, story and shot planning, production data, animation code, rendering, audio, captions, and output QA.
compatibility: Requires Node.js 22 and shell access for current scripts. Blender and FFmpeg are required only for render stages.
---

# Animation production

## Use this Skill

Use it for episode creation and changes to the animation pipeline. Read `AGENTS.md` for repository rules. Read [production requirements](references/production-requirements.md) when making story, visual, camera, character, audio, or delivery decisions.

## Run the workflow

1. Inspect the request, current branch, changed files, relevant source, tests, package scripts, and available tools. Never assume a command or runtime exists.
2. Identify the next production stage that is actually implemented. Check its inputs, outputs, and dependencies in the repository before using it.
3. Create or update structured episode data. Follow `schemas/episode.schema.json`; keep stage handoffs explicit and machine-readable.
4. Validate data before passing it to another stage. Fix contract errors at their source; do not bypass validators.
5. Execute the available script or runtime. When a required stage is missing, implement that stage as a bounded code change with tests; do not describe it as an existing capability.
6. Verify the actual output. Tests verify code behavior; rendered frames verify visuals; listening verifies audio; only a checked MP4 is a completed episode.
7. Report changed files, commands and results, output evidence, remaining gaps, and the next bounded stage.

## Episode pipeline

Follow the story-driven order:

`idea → research → story/narration → shot plan → episode JSON → assets and scene → animation/camera → narration/audio/captions → render/mux → QA → MP4`

Adapt the number and length of scenes, shots, characters, props, effects, and assets to the story. Do not force a fixed duration or shot count. Treat 45–60 seconds as a planning reference only.

Research factual claims and keep sources with the episode. Write natural Indonesian narration by default. Derive `words.json` from the actual narration audio; never invent word timestamps.

## Current executable interface

- Run tests: `npm test`
- Inspect camera data: `npm run episode:camera -- episode.json`
- Inspect selected frames: `npm run episode:camera -- episode.json 0,15,30`

The camera command validates the episode, compiles its millisecond camera keyframes, and prints deterministic poses. It does not build a scene or render a video.

Before using another command, inspect `package.json` and `scripts/`. Never invent commands or imply an unimplemented stage is available.

## Production rules

- The story determines locations, environment, props, events, atmosphere, and shot design.
- Keep the recurring illustrated character recognizable. Choose 2D cutout, layered 2D rig, or 3D elements only when the shot requires them.
- Define camera paths per shot. Episode timing and keyframes use milliseconds; evaluate them at integer output-frame timestamps through `src/episode/camera-adapter.ts`.
- Rendered state must be deterministic from episode data, frame number, and seed. Do not use wall-clock time or unseeded randomness.
- Use one validated JSON contract between production stages. Keep the schema, validator, runtime, tests, and Skill instructions aligned.
- Keep the owner out of manual coding, asset preparation, animation, timeline editing, and audio/video assembly.

## Completion

A brief, storyboard, JSON file, still, smoke render, passing test, or metadata probe is not a finished episode. Claim completion only after a playable vertical MP4 has passed metadata and decode checks and its representative frames and audio have been inspected.
