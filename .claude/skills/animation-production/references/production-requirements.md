# Production requirements

This file contains the project's production decisions and acceptance criteria. The Skill defines the agent procedure; source code and scripts perform the work.

## Story

- The story determines the setting, characters, actions, props, atmosphere, shot design, and duration.
- Use a clear opening, progressive development, escalation where appropriate, and a satisfying reveal, consequence, or ending. Do not force a twist or use the same story structure for every episode.
- Vary formats across micro-documentary, factual education, psychology, hypothetical experiments, mystery, thriller, and comedy when the premise supports them.
- Keep factual claims verifiable. Separate facts, interpretation, hypothesis, and dramatization.
- Indonesian is the default narration and subtitle language. Use natural, active narration with varied delivery and purposeful pauses.
- 45–60 seconds is a planning reference, not a limit. Do not cap duration, shots, scenes, characters, props, or effects arbitrarily.

## Visual direction

- Maintain a recurring, simple illustrated character: predominantly white form, dark outline, readable head and body proportions, and expressive eyes, eyebrows, and mouth.
- Supporting characters may be added when the story needs them. Preserve identity and design consistency across shots.
- Integrate illustrated 2D characters into a dimensional, stylized 3D environment. Select cutout, layered 2D rig, or 3D elements according to the required movement, camera angle, and interaction.
- Use clear silhouettes, controlled color, intentional lighting, depth, contact shadows, and mobile-readable details.
- Build the environment from the episode's actual setting. Do not reuse a reference video's location, set layout, or props by default.
- World time-of-day is part of episode data; the render pipeline derives palette, key-light direction, and grade from the selected preset.
- Use procedural detail only when it improves the shot. Prefer stable, reusable assets over rebuilding assets every frame.

## Camera and animation

- Every shot owns its timing and camera path. Use ordered camera keyframes with millisecond offsets.
- The episode camera contract is implemented in `schemas/episode.schema.json` and `src/episode/camera-adapter.ts`. Preserve millisecond timing; do not round keyframes independently to frames.
- Shot intervals are start-inclusive and end-exclusive. Uncovered output frames are errors.
- Motivate camera movement by action, narration, emotion, or reveal. Preserve subject readability and visual continuity.
- Evaluate animation from integer frame numbers and a stable episode seed. The same inputs must produce the same frame regardless of render order.
- Do not use wall-clock time, `requestAnimationFrame`, or unseeded randomness for rendered state.

## Video references

Use the supplied videos, including the RicksClips examples and the user's additional reference video, as studies of storytelling, visual clarity, expressive performance, shot rhythm, camera movement, and production quality.

Do not copy distinctive character designs, scripts, dialogue, exact shot sequences, environments, staging, or sound arrangements. A reference provides techniques and quality goals, not a template. The episode's story always decides where the character is and what exists in the scene.

## Audio and captions

- Keep narration, music, sound effects, and captions as separate production elements.
- Time captions and visual/audio cues against the actual narration.
- `words.json` is the canonical word-level timing file. Generate or verify it from the rendered narration audio.
- Use music and effects to support the story without obscuring narration. Use assets with suitable usage rights.
- Never fabricate timing, licensing, or synchronization evidence.

## Delivery and QA

- Primary format: vertical 9:16, target 1080×1920, MP4 with H.264 video and AAC audio.
- Choose frame rate, duration, render complexity, and encoding settings according to the story, mobile readability, platform requirements, and measured runtime capability.
- Keep captions and important visual information clear of mobile interface areas.
- Check output dimensions, frame rate, duration, codec, audio stream, and successful full-file decoding.
- Inspect representative frames for composition, character continuity, motion, lighting, artifacts, and caption placement.
- Listen to the final audio for narration clarity, clipping, balance, and synchronization.
- A stage is accepted only when its implementation, automated checks, and actual output support the claim.
