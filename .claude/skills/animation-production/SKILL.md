---
name: animation-production
description: Create story-driven animation episodes and maintain this repository's 2.5D video production system. Use for story development, visual planning, characters, camera, deterministic animation, audio, captions, rendering, and quality checks.
---

# Animation production

This skill is the primary operating entry point for AI agents working on this repository. It defines how to understand, plan, implement, and verify work; it is not a replacement for the owner's full production brief.

Authority and consistency:
- The owner's latest explicit prompt and clarifications define the intended product. Earlier examples are reference values unless explicitly made mandatory.
- This skill defines the agent workflow and production behavior.
- `AGENTS.md` and `CLAUDE.md` define repository-wide working rules and must agree with this skill.
- `schemas/episode.schema.json` is the machine-readable episode data contract; `src/episode/validate.ts` must enforce the same contract.
- [Production requirements](references/production-requirements.md) is a technical reference for implementation details, not an independent source of product decisions. If it contains an older value or assumption, follow the latest owner clarification and update the reference before relying on it.

Do not leave duplicate rules with different meanings. When changing a contract, update its schema, validator, tests, packaging, and relevant instructions together.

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

Use `schemas/episode.schema.json` as the shared production-data contract. Episode timing uses milliseconds; `words.json` is the canonical word-timing source and must be derived from or checked against the actual narration audio. Camera evaluation may convert validated millisecond timing to integer frames using the episode FPS. Specialist stages must validate their JSON output against the contract before passing it downstream.

The story decides the locations, architecture, props, characters, weather, time of day, and events. The supplied town image defines visual language only; it does not require every episode to contain its canal, wagon, barrels, or exact street layout.

A production brief, storyboard, JSON file, or still image is not a finished animation. A finished episode requires a rendered MP4 and technical plus visual/audio checks.

## 3. Animation craft: create the illusion of life

Animation is the controlled illusion that static forms are alive, weighted, aware, and emotionally present. Do not treat animation as moving drawings or models between coordinates. Every movement must communicate physical cause, intention, emotion, or direct the viewer's attention.

### Space, time, and force

- Design timing and spacing together. The same distance can feel heavy, light, hesitant, sudden, or elastic depending on how frames distribute that distance over time.
- Use acceleration, deceleration, arcs, overlap, follow-through, anticipation, and controlled overshoot to express inertia. Do not apply easing mechanically: the curve must fit the mass, force, surface, and intention.
- Separate motion axes when simultaneous movement would look mechanical. Let hips, chest, head, hands, feet, props, and camera lead or follow according to the action.
- Every action needs a readable cause and consequence. Gravity, momentum, balance, friction, impact, deformation, and recovery must agree unless a deliberate cartoon exaggeration makes the intended joke or emotion clearer.
- Establish a support point and center of mass. Feet must plant, hands must grip, objects must transfer force, and collisions must produce a coherent reaction. Avoid sliding, floating, penetration, and weightless stops.
- Use arcs and connected trajectories. Avoid straight-line interpolation when a curved path better expresses body mechanics or object motion.

### Acting and psychology

- Animate intention before movement. A change of attention can begin with the eyes, then head, torso, and limbs; use this sequence only when it supports the character's thought and timing.
- Build each action from motivation: what the character notices, wants, fears, decides, and does. Pauses and stillness are active choices, not empty frames.
- Use pose, silhouette, gaze, asymmetry, posture, tempo, and gesture to communicate subtext without dialogue.
- Movement rhythm must reflect character and emotion. Hesitation, panic, confidence, fatigue, curiosity, and deadpan humor require distinct timing and spacing.
- Facial animation must remain readable at phone size. Use eye direction, brows, mouth shape, and small asymmetries deliberately; avoid random facial motion and decorative micro-movements.
- Prepare mouth shapes and jaw movement in relation to speech where useful, then validate lip-sync against actual audio timing. Do not invent phoneme precision when the available alignment cannot support it.

### Directing attention

- Treat the frame as a hierarchy of attention. Use contrast in movement, scale, silhouette, focus, lighting, color, and camera to guide the eye toward the story beat.
- A moving element gains emphasis against stillness. Do not animate everything at once.
- Stage actions so the viewer can read the anticipation, contact, reaction, and result. Preserve clear silhouettes and avoid hiding important hand-object contact.
- Camera movement must have a dramatic or spatial reason. It should reveal, follow, emphasize, compare, or reframe—not move merely to appear cinematic.
- Compose for a vertical phone screen. Check the actual final-size image, UI-safe areas, face readability, and the number of competing focal points.

### Production method

1. Observe or research the physical action and emotional intention. Identify mass, support, force, direction, timing, and the key visual information.
2. Block key poses and camera first. Confirm silhouette, balance, staging, and story clarity before adding detail.
3. Establish timing and spacing. Test the action at playback speed, not only as still frames.
4. Refine arcs, axis separation, anticipation, overlap, follow-through, secondary motion, and contact.
5. Polish facial acting, eye focus, asymmetry, lip-sync, transitions, and small details only where they strengthen the beat.
6. Review frame-by-frame and at normal speed. Remove jitter, accidental drift, unnecessary motion, broken contact, and unclear poses.
7. Verify determinism: the same episode data, seed, and frame must produce the same pose and image.

Do not force every principle into every shot. Select only the techniques that make the action physically convincing, emotionally legible, and narratively clear. Exaggeration is welcome when it preserves readable cause and effect.

## 4. Story and factual accuracy

- Use a clear hook, conflict, stakes, information gap, cause and effect, reveal, and concise ending.
- Match the narration and shot count to the requested duration. Do not pad a story to reach a target.
- For factual stories, research reliable sources and distinguish verified fact, interpretation, hypothesis, and dramatization.
- Never invent sources, quotations, statistics, events, or audio timing.
- The story determines scene content; the visual reference determines style only.

## 5. Environment system

Keep world configuration, geometry, materials, shading, lighting, and final grading in separate modules.

- Use modular geometry and detail that remains visible at final 9:16 resolution.
- Avoid realistic PBR as the dominant style, noisy textures, excessive normal/bump mapping, and unneeded micro-detail.
- Use flat colors, controlled gradients, readable outlines, gentle material variation, and directional shadows.
- Implement only architecture and props requested by the story.
- Procedural material variation must be seeded and deterministic.
- Sun direction, shadows, fog tint, sky gradient, and grading must agree with the selected world time.
- Treat numeric visual values as initial parameters. Inspect renders before tuning or claiming compliance.

## 6. Camera and shot system

- Store shot timing and camera data with the story. Each shot owns its start frame, duration, cut/transition, position, look target, FOV, and roll.
- Evaluate camera pose directly from the requested frame. Do not depend on previous frames, wall-clock time, or requestAnimationFrame.
- Use smootherstep: 6t^5 - 15t^4 + 10t^3.
- Initial glide target: 18–40 frames. Hold creep: 0.15–0.35% per frame. Punch: about 0.6% per frame.
- Avoid unexplained static holds and sudden position/FOV jumps.
- Support motivated dolly, truck, pan, tilt, orbit, crane, push, pull, zoom, whip, and Dutch-angle moves as needed.
- Use depth of field only when it supports subject separation and composition.

## 7. Character system and deterministic motion

- Characters are illustrated 2D elements placed in a 3D scene, not realistic 3D humans.
- Preserve proportions, outline, palette, facial construction, costume, and pose across shots.
- Expressions must read from facial shapes and silhouette.
- Derive blink timing, walk cycles, body bob, lean, pose, and accessory motion from integer frame data and seeded character identity.
- Keep feet aligned to the ground, billboard orientation correct, and contact shadows restrained.
- Cache reusable character textures and geometry. Do not rebuild them on every frame.

## 8. Audio, captions, and delivery

- Integrate narration, licensed music, sound effects, and captions as separate, testable stages.
- Keep provider credentials in GitHub Secrets, never in code or logs.
- Primary delivery is vertical 1080x1920, 9:16, MP4/H.264, with AAC audio at 48 kHz where supported.
- Select 30 or 60 FPS based on motion requirements and measured pipeline capability. Select episode duration from the story, narration, and pacing; the latest working reference is about 30–50 seconds, not a mandatory limit.
- Loudness, true peak, music level, SFX level, and silence thresholds are measured starting points, not universal constants. Use loudness analysis and listen to the actual mix before setting acceptance limits.
- Captions must match spoken words and timing. Never guess word timings.
- Do not claim audio synchronization until timing is generated from or checked against the actual narration.

## 9. Implementation and verification

For each repository task:

1. Change one bounded module or behavior.
2. Add tests for expected behavior, boundaries, invalid inputs, and determinism.
3. Run `npm test` and relevant static/build checks.
4. Run the relevant render or integration test.
5. Inspect representative rendered frames and listen to audio when applicable.
6. Check the GitHub Actions run for the exact commit.
7. Report changed files, evidence, failures, limitations, and next step.

A stage is complete only when code exists, tests pass, the relevant workflow succeeds, and required visual/audio output has been inspected. A layout data object is not a rendered environment. A smoke-test cube is not a production scene. Metadata is not visual QA.

## 10. Scope and cost

- Prefer open-source tools and the simplest architecture that meets the visual target.
- Measure runner time, memory, and render duration before increasing resolution or scene complexity.
- Keep routine unit tests fast. Run heavy render tests only when needed.
- Do not add Claude API, AI video generation, diffusion, cloud GPU, manual editing steps, or paid services without a demonstrated need and explicit approval.
- Do not create duplicate instructions or unrelated documentation.
