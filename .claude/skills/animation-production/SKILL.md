---
name: animation-production
description: Inspect and validate story-driven 2.5D animation episode data, evaluate camera frames, and render a deterministic Blender preview for YouTube Shorts. Use when preparing or checking an episode render.
compatibility: Requires Node.js 22, Blender, and FFmpeg for preview rendering.
---

# Animation production

1. Read the production requirements and supplied episode JSON. Identify the intended story, output, and available production data.
2. Apply the originality gate in the production requirements before creating or revising creative material. Use references only for broad craft principles. Develop the story, title, wording, character identity, scenes, shot order, environment, captions, and sound independently. Review the planned result for recognizable similarities and revise before production.
3. Validate the episode and inspect requested camera frames:

       npm run episode:camera -- <episode.json> [frame,frame,...]

   Confirm the command exits successfully and returns the requested frame samples.
4. Render the supported visual preview:

       npm run episode:preview -- <episode.json> <output.mp4> [scale]

   Confirm H.264 metadata, expected dimensions and frame rate, and successful full-file decode.
5. Inspect representative frames from the rendered MP4. Reject broken framing, missing objects, or camera discontinuities.
6. Report the output path, metadata, validation result, originality review status, and limitations. Do not report an unperformed review as passed.

Current capability boundary: this pipeline renders an environment-and-camera preview without characters or audio. It does not yet produce a finished animated episode with character performance, narration, music, sound effects, captions, or final mastering. Do not claim those stages are complete or replace them with static placeholders.

The episode story determines the scene and setting. Use supplied character images only as the user's intended project-character input; never use a character from a reference video as a design target. Apply the production requirements when implementing or evaluating story, character, environment, camera, audio, and mobile composition.
