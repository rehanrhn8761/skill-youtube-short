---
name: animation-production
description: Produces story-driven 2.5D animated Shorts and operates this repository's production pipeline. Use for episode research, story and shot planning, production data, animation code, rendering, audio, captions, and output QA.
compatibility: Requires Node.js 22 and shell access. Blender and FFmpeg are required for preview rendering.
---

# Animation production

## Use this Skill

Use it for episode creation and changes to the animation pipeline. In the source repository, read `AGENTS.md` for repository rules. In the portable package, follow this Skill and its bundled references; `AGENTS.md` is repository-level and is not included. Read [production requirements](references/production-requirements.md) when making story, visual, camera, character, audio, or delivery decisions.

## Run the workflow

1. Inspect the request, branch, relevant files, tests, scripts, and available tools.
2. Identify which production stages are implemented. Check each stage's input, output, and dependencies before using it.
3. Create episode data using `schemas/episode.schema.json`.
4. Validate every stage handoff. Fix invalid data at its source; never bypass the contract.
5. Run the available production command. Implement a missing stage as a small tested code change rather than describing it as available.
6. Verify the actual output and report the evidence and remaining gaps.

## Episode pipeline

`idea → research → story/narration → shot plan → episode JSON → assets and scene → animation/camera → audio/captions → render/mux → QA → MP4`

Adapt duration, scenes, shots, characters, props, effects, and assets to the story. Do not force fixed limits. Treat 45–60 seconds as a planning reference only.

Research factual claims and retain their sources with the episode. Indonesian is the default narration and subtitle language. Derive `words.json` from actual narration audio; never invent word timing.

## Executable commands

- Tests: `npm test`
- Inspect camera poses: `npm run episode:camera -- episode.json`
- Render a visual preview: `npm run episode:preview -- episode.json output/preview.mp4`

The preview command validates the episode, compiles camera poses and scene settings in TypeScript, then renders the episode's environment objects in Blender and encodes an H.264 MP4 with FFmpeg. Object kinds resolve through the environment geometry catalog. Material families, seeded color variation, day/golden-hour world settings, key-light direction, and grade saturation come from the shared TypeScript environment modules. Preview scale can be reduced with a final argument between 0 and 1.

The current preview renderer supports episode environment objects and camera motion. It does not yet render characters, narration, music, sound effects, or captions. It is not a finished episode pipeline.

## Production rules

- The story determines locations, environment, props, events, atmosphere, and shot design.
- Preserve the recurring illustrated character. Choose 2D cutout, layered 2D rig, or 3D elements according to the shot.
- Camera paths belong to individual shots. Episode keyframes use milliseconds and are evaluated at integer output-frame timestamps through `src/episode/camera-adapter.ts`.
- Rendered state must be deterministic from episode data, frame number, and seed.
- Keep the schema, validator, runtime, tests, packaging, and Skill instructions aligned.
- Do not require the owner to code, prepare assets, animate, edit timelines, or assemble audio/video.

## Completion

A brief, storyboard, JSON file, still, preview, passing test, or metadata probe is not a finished episode. Claim completion only after a playable final MP4 passes metadata and decode checks and its representative frames and audio have been inspected.
