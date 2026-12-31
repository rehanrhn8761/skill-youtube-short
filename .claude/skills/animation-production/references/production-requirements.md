# Production requirements

This file contains the project's production decisions and acceptance criteria. The Skill defines the agent procedure; source code and scripts perform the work.

## Originality gate

Original work is mandatory. References may inform broad craft principles such as clarity, pacing, expressive performance, cinematography, depth, and audio hierarchy. They are not templates or sources of creative material.

Do not reproduce or closely paraphrase a reference's distinctive character design, title, script, dialogue, catchphrase or verbal pattern (including “You see…”), scene, staging, shot sequence, or audio motif. Do not retell a topic through the same ordered sequence of points, examples, explanations, and reveal. A shared factual subject is acceptable only when independently selected and developed from a different question, angle, evidence selection, narrative progression, and conclusion.

Create the project's character identity independently. User-supplied character artwork may define the intended project character; it does not authorize borrowing features from a reference video. Establish the project's own silhouette, proportions, facial layout, details, palette, and rig. If the supplied design or a planned variation is recognizably close to a referenced character, redesign it.

Do not recreate a recognizable visual identity by combining a similar set or staging, palette, caption typography/layout/animation, and audio arrangement. Treat these as independent design decisions, not a bundle to reproduce.

Before production, perform a similarity review: compare the proposed concept and title, story outline, character design, scene and shot plan, environment, captions, and audio against the available references. Revise recognizable similarities, including similarities created by a combination of otherwise generic elements. If the reference material is unavailable for inspection, state that the comparison is incomplete; do not claim originality has been verified. Automated tests can check that this policy exists, but they cannot prove creative originality.

## Story

- The story determines the setting, characters, actions, props, atmosphere, shot design, and duration.
- Use a clear opening, progressive development, escalation where appropriate, and a satisfying reveal, consequence, or ending. Do not force a twist or use the same story structure for every episode.
- Vary formats across micro-documentary, factual education, psychology, hypothetical experiments, mystery, thriller, and comedy when the premise supports them.
- Keep factual claims verifiable. Separate facts, interpretation, hypothesis, and dramatization.
- Indonesian is the default narration and subtitle language. Use natural, active narration with varied delivery and purposeful pauses.
- 45–60 seconds is a planning reference, not a limit. Do not cap duration, shots, scenes, characters, props, or effects arbitrarily.

## Visual direction

- Maintain a recurring project-owned illustrated character. The user's supplied character references define the intended project identity when provided for that purpose; keep its light, simple visual direction and expressive movable facial elements without recreating a video-reference character.
- Establish and preserve the character's own silhouette, proportions, facial geometry, details, and rig. Supporting characters may be added when the story needs them.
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

Use the supplied videos, including the RicksClips examples and the user's additional reference video, only to study broad storytelling, visual clarity, expressive performance, shot rhythm, camera movement, and production quality. Apply the originality gate above to every reference and every episode.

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
