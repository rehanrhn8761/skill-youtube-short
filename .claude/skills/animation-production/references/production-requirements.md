# Production requirements

## Contents

- Product intent and operating model
- Story and visual direction
- Environment
- Camera and shot system
- Character system
- Character/environment integration
- Outline and post-processing
- Determinism and frame timing
- Audio, word timing, and production
- Quality gates

## Product intent and operating model

- The target is one integrated Claude-compatible Agent Skill that guides a complete, repeatable YouTube Shorts animation production workflow in this repository. Do not split it into multiple independent Skills.
- The owner works from Android and provides prompts, explanations, examples, and feedback. Do not require the owner to write code, manually animate, edit timelines, assemble audio/video, or prepare character/environment assets.
- The Skill is the AI agent's reusable operating procedure; repository code and available runtime tools perform the actual production. Instructions alone do not create a video.
- Prefer a local, open-source production pipeline using deterministic code and available compute. Do not require AI video generators, diffusion services, cloud GPUs, paid services, or additional external AI models without a demonstrated need and explicit approval.
- The intended visual result is a consistent illustrated 2D character integrated into a dimensional, stylized 3D environment. Character identity remains consistent; each story determines its own locations, props, actions, and composition.
- The complete target workflow covers research and fact-checking, story and narration, shot/camera design, procedural character and environment construction, deterministic animation, audio, captions, rendering, muxing, and automated plus human-inspectable QA.
- The delivery goal is a real, playable vertical MP4. Episode data, scripts, still images, smoke previews, successful tests, and metadata probes are intermediate evidence, not substitutes for the final video.
- The owner’s latest clarification takes priority. Numeric examples are starting points unless explicitly declared mandatory; adapt them to story needs, mobile readability, platform requirements, and measured technical capability.

This file is a technical reference for implementation and QA. It does not override the owner's latest prompt or clarifications, and it must not create a second source of product requirements. Values below are historical starting points, not fixed acceptance criteria. Adapt or replace them for the story, mobile readability, platform constraints, and measured pipeline capability. When a value conflicts with the latest owner clarification, update this file before implementation. Do not claim compliance until tests and actual output inspection support it.

## 1. Story and visual direction

- The story determines each episode's location, environment geometry, props, characters, events, time of day, and atmosphere.
- The supplied European-town image is a visual reference only. It defines visual language, not a mandatory story or fixed layout.
- Preserve stylized 2.5D: a 3D environment with illustrated, flat 2D billboard-like characters.
- Visual direction: illustrated/painted surfaces, strong readable silhouettes, controlled flat colors and gradients, dark outlines, soft directional shadows, layered depth, and cinematic composition.
- Avoid realistic PBR as the dominant look, excessive normal/bump mapping, excessive texture noise, generic empty scenes, and details invisible at final output resolution.
- Factual content must distinguish verified facts, interpretation, hypothesis, and dramatization. Never invent sources, events, or statistics.

## 2. Environment

### Module responsibilities

- world.ts: world configuration, scene composition parameters, time of day.
- build.ts: environment geometry construction.
- paint.ts: procedural materials and texture generation.
- shade.ts: color and lighting response.
- lights.ts: light rig and sun direction.
- grade.ts: final color grading.

### Architecture and geometry

- Initial building height variants: 7 m, 8.4 m, 9.8 m.
- Architectural elements: plinth, cornice, windows, sill, hood, doors, doorstep, chimney, and pots.
- Keep forms simple and readable from the active camera. Prioritize silhouette and final-frame visibility.
- Potential story-dependent environment objects: barrel, crate, wagon, trough, hitching rail, water tower, lamp, well, telegraph poles, fence, wooden deck, cobblestone road, grass, stone wall, brick facade, roof, wooden structures, and water surfaces.
- Do not force any listed object into a scene if the story does not need it.

### Procedural material families

Provide separate generators or clearly separated material definitions for grass, cobblestone, stone, deck, wood, water, roof, brick, facade, and chain.

- Stone desaturation: approximately 35%.
- Deck chroma: approximately 51–58%.
- Avoid flat uniform material color; use subtle, controlled, seeded variation.
- Avoid excessive noise and unstable per-frame variation.
- Repeated rendering with the same seed and inputs must reproduce identical material output.

### Sky and atmosphere

Day:
- Sky #3e7fd2; horizon #b8d0ec.
- Sun azimuth 75°; elevation 48°.
- Fog range 25–420 m.

Golden hour:
- Sky #ffc47c; horizon #8a6f8a.
- Sun azimuth 6°; elevation 7°.
- Fog range 20–360 m.

Gradient reference: mix(horizon, top, pow(sin(elevation), 0.55)).

Lighting:
- Key light #FFB36B; sun disc #ffcf9e.
- Light direction and cast shadows must agree.
- Shadows should separate characters from the environment.
- Avoid flat directionless lighting.
- Time-of-day changes must consistently affect sky, light, shadows, fog, and grade.
- Fog must blend with horizon color without erasing important silhouettes.

## 3. Camera and shot system

### Module responsibilities

- story.ts: shot data and per-shot camera data.
- camera.ts: deterministic camera pose evaluation.
- CAMS: camera path data for each shot.
- Each shot owns its millisecond start, duration, transition, and ordered camera keyframes.
- `src/episode/camera-adapter.ts` validates and snapshots the canonical episode camera data once, then samples it at integer frame timestamps derived from the episode FPS. Preserve millisecond keyframe times; do not independently round keyframes to frames. Shot intervals are start-inclusive and end-exclusive, and uncovered frame times are errors.

### Motion

Supported motivated moves: dolly in/out, truck left/right, pan, tilt, orbit, crane, push-in, pull-back, crash zoom, whip transition, and Dutch angle.

- smootherstep: f(t) = 6t^5 - 15t^4 + 10t^3.
- Glide target: 18–40 frames.
- Ease in and out; no unexplained sudden movement.
- Evaluate every pose from the requested integer frame.
- Never use requestAnimationFrame or wall-clock time as rendered camera state.
- Hold creep: 0.15–0.35% per frame. Punch: about 0.6% per frame.
- Avoid static camera holds of 4 or more frames unless there is a deliberate visual reason.
- Peak speed reference: about 25 px/frame at 720p.
- Dutch roll reference: 3–5°.
- Impact shake alternates positive and negative and decays over about 7 frames.

Lens references:
- Wide: 24–28 mm.
- Hero/medium: 38 mm.
- Close-up: 50–65 mm.
- Extreme close-up: 85 mm or more.

FOV:
- Crash zoom reference: 50° to 35° over about 20 frames.
- FOV changes must be smooth.
- Avoid a jump greater than 10° in one frame.

Transition duration references:
- Crossfade: 6 frames.
- Zoom match cut: 8–12 frames.
- Punch: 4–6 frames.
- Flash: 2–3 frames.
- Blur: 6–10 frames.
- Whip: 4–8 frames.

Composition:
- Establish foreground, subject, and background.
- Foreground props should occupy no more than about 20% of the frame as a starting guideline.
- Keep characters readable and important objects unobstructed.
- Camera motion must respond to story events and narration, not random movement.

Depth of field references:
- Hook/river close-up: cInf 15–16 px.
- Close-up: 12–14 px.
- Medium: 10–12 px.
- Park: 7 px.
- Golden sway: 5 px.
- Wide/aerial: 0 px.
- Adjust DOF to subject distance, lens, and composition.

## 4. Character system

### Module responsibilities

- toonbase.js: drawing primitives and base drawing functions.
- roman.js: character construction.
- toon.ts: Three.js character integration.
- cast.ts: cast definitions and per-character configuration.
- cardshade.ts: character-card shading and light response.

### Canvas and visual construction

- Canvas: 600 × 1000 px.
- Baseline: y = 975.
- Scale reference: 1 px = 0.00225 m.
- Bean-shaped head, flat fills, plum outline #241726.
- No blush, face highlights, or neck.
- Chin narrower than upper head.
- Must remain readable at small on-screen sizes.
- Use a consistent skin-color constant/palette; never randomize skin color.

### Drawing API

Implement reusable primitives where needed: poly, ell, line, stroke, dot, shadedFill, inkRing, clip, curve, ellPts, and ribbon.

Helper functions: mul, shade, mix, rad, thickAngle, and rot.

### Proportions and face

- Body height: approximately 3.5 head heights.
- Leg length: approximately 1.4 head heights.
- Limb width: approximately 0.055 head width.
- Simple dot-like hands.
- No neck.
- Eye spacing: approximately 0.26 head width.
- Expressions must read through facial geometry and silhouette, not color changes alone.

Expression set: Neutral, Stern, Stubborn, Squint, Snore, Shock, Laugh, Grin, Sad, Happy, Deadpan, Angry, Confused, Side.

Blink:
- Deterministic interval around 0.5–2.3 seconds.
- Different seed per character.
- Never generate a new random blink state on each render.
- Shot data can override expression.

Costume archetypes: Rifleman, Officer, Kid, Parent, Townsfolk, Legion, Old, Toga, CivA, CivB, CivC, WorkA, WorkB.

Arm poses: Hang, Spear, Shield, Point, Reach, Up, Wave, Hip, Belly, Temple, Lift, Cheek, Cross, Thumb.

Animation references:
- Billboard yaw faces the camera.
- Walk cycle: about 30 frames.
- Body bob: about 5%.
- Lean: about 1–7°.
- Stride: about 0.8 m.
- Contact shadow opacity: about 0.5.

## 5. Character/environment integration

- Characters are 2D illustrated cards inside the 3D world.
- Character scale must match nearby world objects.
- Feet must follow ground height; character must not float or intersect the ground.
- Keep baseline consistent.
- Billboard orientation must face the camera correctly.
- Contact shadow integrates character with the ground.
- Character reactions and motion follow narration timing.
- Day card shadow: #444380, opacity 0.15.
- Golden-hour rim: #FFB36B, opacity 0.3.
- NOINK marks materials that must not receive outlines.
- Use CanvasTexture and PlaneGeometry where appropriate.
- Cache textures using quantized parameters. Do not regenerate character textures each frame.

## 6. Outline and post-processing

Module responsibilities: ink.ts, lensblur.ts, and grade.ts.

Outline:
- World ink: #030303.
- Reference width: about 5.1 px at 6 m.
- Reference width: about 3.3 px at 90 m.
- Crease above 35° may reduce width to about 0.8×.
- Depth-jump threshold: about 1%.

Atmosphere:
- Distant fog tint strength: about 0.3.
- Fog should blend with horizon.
- Preserve important silhouettes.

Lens effects: depth of field, bokeh, light barrel distortion, and chromatic aberration.

Bloom:
- Only use for emissive HDR content.
- Do not apply excessive global bloom.

Color grading:
- Day saturation: 1.08.
- Target luminance: 100–130.
- Tone mapping: neutral.

Post-processing order:
1. Ink.
2. Lens Pre.
3. Lens Main.
4. Bloom.
5. Tone Mapping.
6. Grade.

## 7. Determinism and frame timing

Frame number is the only animation clock for camera, character transforms, expression, blinking, body motion, environment motion, visual effects, transitions, captions, and audio synchronization.

- Use frame-based evaluation and interpolation.
- With Remotion, use useCurrentFrame() and interpolate() for rendered state.
- Do not use requestAnimationFrame, timers, or wall-clock time to determine rendered state.
- Do not use unseeded Math.random().
- The same frame must render identically even if frames are requested out of order or more than once.
- Cache expensive reusable assets.

## 8. Audio, word timing, and production

Delivery targets:
- 1080 × 1920.
- 9:16.
- 30 or 60 FPS, selected for the episode and supported by the renderer.
- Use 45–60 seconds as the initial planning target from the owner's original brief, not a hard limit. Let the story, narration, pacing, platform constraints, and measured render capability determine the final duration; do not pad a story to meet the target.
- MP4, H.264.
- AAC, 48 kHz where supported.
- Loudness starting point near -14 LUFS, measured and adjusted for the actual mix and platform requirements.

Every shot integrates environment, character, camera, lighting, visual effects, audio, and captions.

Canonical timing source:
- words.json.
- Every word entry contains word, start, and end.
- Validate word timing and synchronize reactions, camera cues, effects, and captions to actual narration.
- Do not invent word timestamps.

Audio requirements:
- Narration, music, and sound effects must be separately manageable.
- Use assets with suitable usage rights.
- Protect provider credentials using GitHub Secrets.
- Verify audio/video sync and measure loudness.

## 9. Quality gates

Environment:
- Depth and cinematic composition are visible.
- Scene is not empty or generic.
- Details support the story and survive final resolution.
- Palette and lighting remain consistent.

Camera:
- Every movement has a visual purpose.
- Motion is smooth and measured.
- No random camera movement or accidental jumps.

Characters:
- Proportions and appearance remain consistent.
- Expressions are readable.
- Feet remain grounded.
- No unintended intersections with the environment.
- Animation follows narration timing.

Image:
- Outlines and shadows remain consistent.
- DOF matches subject distance.
- Color changes have an intentional cause.
- No flicker, corruption, or unintended frozen frames.

Render:
- Individual frames are reproducible.
- Audio and visuals are synchronized.
- Captions match narration.
- MP4 is playable and passes metadata, decode, visual-frame, and audio checks.

No requirement is complete merely because it appears in this file. Completion requires implementation, automated tests, relevant workflow success, and inspection of the actual rendered output.
