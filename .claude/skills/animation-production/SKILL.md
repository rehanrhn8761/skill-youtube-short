---
name: animation-production
description: Validates episode data and renders deterministic Blender previews for story-driven 2.5D YouTube Shorts. Use when asked to inspect an episode, render a preview, produce a Short, or improve this production pipeline.
compatibility: Requires Node.js 22; Blender and FFmpeg are required for preview rendering.
---

# Animation production

## Critical rules

- Use only stages backed by executable code. A schema, cue, or file alone does not prove a stage works.
- Current output is a silent environment-and-camera preview. Characters, narration, music, sound effects, captions, and final mastering are not implemented.
- Never describe a preview as a finished episode or invent missing output.
- Adapt duration, scenes, shots, characters, props, and effects to the story. The 45–60 second range is a reference, not a limit.
- Use RicksClips and supplied videos as quality references for storytelling, readable performance, camera, rhythm, and production. Do not copy their characters, scripts, scenes, environments, staging, or distinctive identity.

## Select the task mode

- Episode request: use production mode. Do not edit source code or expand the pipeline.
- Repository or Skill improvement request: use development mode. Make one bounded change, add a regression test, and verify the exact commit.
- If production needs an unavailable stage, stop with GAGAL, name the missing stage, and do not substitute a fake result.

## MODE REPO

1. Read AGENTS.md. Check git status --short and the current branch. Never change main.
2. Read references/production-requirements.md when making story, visual, camera, character, audio, or delivery decisions.
3. Inspect camera data and validate the episode:

       npm run episode:camera -- <episode.json> [frame,frame,...]

   Success: JSON contains the requested frame samples and no validation error.
4. Render the supported visual preview:

       npm run episode:preview -- <episode.json> <output.mp4> [scale]

   Success: command reports H.264 metadata, expected dimensions and frame rate, and successful full-file decode. The preview has no audio.
5. For development changes, run npm test. For renderer changes, also run the preview and inspect representative frames. Check CI for the exact commit.

## MODE PORTABEL

1. Work from the installed Skill package root. Read references/production-requirements.md when creative or technical requirements are needed.
2. Inspect and validate an episode:

       npm run episode:camera -- <episode.json> [frame,frame,...]

3. Render the supported visual preview:

       npm run episode:preview -- <episode.json> <output.mp4> [scale]

   Success: command reports H.264 metadata and successful full-file decode. Blender and FFmpeg must be installed.
4. Do not run npm test: the portable package does not include the repository test suite.

## Failure handling

- Production mode: report GAGAL, the failing stage, the command output, and the missing dependency or capability. Do not modify pipeline code.
- Development mode: identify the failing file and test, fix only the related behavior, rerun the failing test and npm test, then rerun the affected production command.
- Never bypass validation, hide unsupported object types, or accept an uninspected render as visual proof.

## Completion

- Report the exact command, output path, validation result, and remaining limitations.
- Claim final completion only after a playable MP4 passes metadata and full decode checks and representative frames and final audio have been inspected.
- A preview, test pass, or successful packaging step is not a finished episode.

## Mandatory rules

Never edit the pipeline for an episode request. Never call a preview a finished episode. If a required stage is missing, stop and report GAGAL.
