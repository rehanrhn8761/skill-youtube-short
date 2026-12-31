---
name: animation-production
description: Inspect and validate story-driven 2.5D animation episode data, evaluate camera frames, and render a deterministic Blender preview for YouTube Shorts. Use when preparing or checking an episode render.
compatibility: Requires Node.js 22, Blender, and FFmpeg for preview rendering.
---

# Animation production

1. Read the supplied episode JSON and identify its intended output and available production data.
2. Validate the episode and inspect requested camera frames:

       npm run episode:camera -- <episode.json> [frame,frame,...]

   Confirm the command exits successfully and returns the requested frame samples.
3. Render the supported visual preview:

       npm run episode:preview -- <episode.json> <output.mp4> [scale]

   Confirm H.264 metadata, expected dimensions and frame rate, and successful full-file decode.
4. Inspect representative frames from the rendered MP4. Reject broken framing, missing objects, or camera discontinuities.
5. Report the output path, metadata, validation result, and limitations.

Current capability boundary: this pipeline renders an environment-and-camera preview without characters or audio. It does not yet produce a finished animated episode with character performance, narration, music, sound effects, captions, or final mastering. Do not claim those stages are complete or replace them with static placeholders.

Apply the production requirements when implementing or evaluating story, character, environment, camera, audio, and mobile composition. The episode story determines the scene and setting. Use the supplied character images as design references and RicksClips as a quality reference for storytelling, expressive animation, cinematography, pacing, and audiovisual craft. Do not reproduce distinctive designs, scripts, or scenes.
