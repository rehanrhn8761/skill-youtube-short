# Project Specification — Autonomous Animation Production

## Purpose

Build one Claude Agent Skill named `autonomous-animation-production` that directs an autonomous, repeatable workflow for producing animated YouTube Shorts. The user controls the workflow from an Android phone. The user should not need to operate an animation editor, draw assets manually, assemble a timeline manually, or run a studio/team workflow.

The Skill is the primary product. Supporting TypeScript and Python modules are implementation components of that single system, not separate Skills and not a user-facing animation application.

## Working principles

- Build and validate incrementally over a 14-day development and testing period; do not optimize for a one-hour build.
- Do not invent missing requirements. Mark unresolved details explicitly and verify technical assumptions with tests.
- Prefer a working, measured implementation over a large untested code drop.
- Do not claim a render, workflow, integration, or QA check succeeded unless its result has been observed.
- The Skill provides instructions and orchestration; it is not itself a compute engine. Code execution and rendering require an available execution environment. The feasibility and limits of that environment must be demonstrated.
- No generative AI video model, diffusion model, or cloud GPU dependency is part of the requested production approach.
- Generate characters, environments, props, and visual effects procedurally; do not require user-supplied character images or environment photographs.

## Confirmed production targets

- Video duration: 55–70 seconds.
- Final format: vertical MP4, 1080 × 1920, 30 FPS, H.264 video and AAC audio.
- Higher-resolution rendering followed by downscaling is the proposed quality approach; exact render scale must be validated.
- Story structure: hook, setting, action, snap/reaction, explanation, callback.
- Typical shot plan: approximately 14–16 shots, usually 2–3.5 seconds each; adjust to the story and final duration.
- Captions are synchronized from actual word-level audio timestamps.
- Audio target discussed: 48 kHz stereo final mix and approximately -15 LUFS; validate against the final content and platform needs.

## Visual system

### Characters

- Initial implementation: 2D procedural character cards/billboards placed in a 3D world.
- Character canvas specification: 600 × 1000 transparent pixels.
- Visual language: white bean-like head and body, dark plum outline, expressive eyes/pupils/brows/mouth, modular body parts and outfits.
- Expressions: neutral, stern, stubborn, squint, snore, shock, laugh, grin, sad, happy, deadpan, angry, confused, side.
- Arm poses: hang, spear, shield, point, reach, up, wave, hip, belly, temple, lift, cheek, cross, thumb.
- Blink timing and crowd variation should be deterministic/seeded.
- Character billboards face the camera; characters bypass the world ink pass (NOINK) and use dedicated card shading/contact shadows.
- A full 3D rigged character route is an optional future direction, not the initial implementation.

### Procedural world

- Build environments from Three.js geometry, procedural Canvas2D textures, and custom shaders.
- No required external photographs or AI-generated image assets.
- Core world concerns include lighting/sky/fog, procedural paint/textures, architecture and props, scene construction/culling, shading, grading, and outlines.
- Lighting presets specified so far: Day and Golden.
- World style: painted, muted palettes; two-tone shading; avoid relying on PBR/normal/bump textures for the intended look.
- Reusable environment families include land, street, room, and props; additional set types can be added as needed.

### Camera and post-processing

- Camera is data-driven per shot and evaluated per frame.
- Use smooth eased glides, subtle creep during holds, controlled punch-ins, and deliberate transitions; avoid unintended frozen shots.
- Camera data includes frame, duration, cut/transition, position, look target, FOV, and roll.
- Convert focal-length references in millimeters to Three.js FOV correctly; do not treat the two units as interchangeable.
- Focus should prioritize the subject/eyes. Depth of field is selective, not continuously heavy.
- Camera QA should detect unintended stillness, excessive speed, roll, FOV jumps, and subject/collision problems.
- Proposed post chain: ink, lens effects/DOF, bloom, tone mapping, and grade. The exact tone-mapping choice remains to be validated.

## Audio and captions

- Generate or obtain narration, then create word-level timestamps from the actual audio.
- Lock the narration audio and its timestamp data before final visual timing.
- Use Python modules for timeline, sound effects, music/instruments, DSP, ducking, and mixing.
- Captions should be short (typically 1–2 words), high contrast, and placed in the vertical safe area.
- Final audio/video duration must match.

## Quality assurance

- Inspect rendered frames/contact sheets and run automated checks.
- Check for black/white frames, frozen frames, visual pops, camera motion issues, collisions, audio loudness/clipping, subtitle timing, and final file integrity.
- Failed checks must produce actionable reports; fix and rerender affected sections, then rerun QA.
- Deliver only a verified playable MP4 as a completed production result.

## Development approach

The intended development and test window is 14 days. This is a planning target, not a claim that all work has already been completed.

1. Verify the execution environment and the feasibility of Node.js, Python, Remotion, Three.js headless/software rendering, and FFmpeg.
2. Establish the repository and reproducible dependency/configuration baseline.
3. Implement the single Skill and the smallest executable production skeleton.
4. Add visual systems incrementally: character, world, camera, and post-processing.
5. Add narration/audio/captions and integrate the timeline.
6. Render a test short, inspect it, fix issues, and rerender.
7. Verify the final MP4 and document repeatable operation from a phone-controlled workflow.

## Open technical decisions — do not guess

These items require validation or an explicit decision before implementation is treated as final:

- Which Claude execution environment will load the Skill and run code, and how it will be reached from the phone.
- Whether GitHub Actions runners can render the required Three.js/Remotion output reliably without a dedicated GPU, and the practical runtime/resource limits.
- Exact compatible and pinned versions of Node.js, Remotion, Three.js, related post-processing packages, Python, and FFmpeg.
- Whether the final render uses the proposed supersampling scale and which tone-mapping pipeline is correct for the intended look.
- Narration/TTS provider and associated cost/credential handling.
- Whether Whisper runs in the chosen environment and which model/implementation is feasible.
- How Claude is invoked/orchestrated in the production workflow; a Skill file alone does not automatically run inside GitHub Actions.
- Exact licensing and provenance of any optional third-party props, fonts, sound effects, or other assets.

## Repository and implementation constraints

- Repository: `rehanrhn8761/skill-youtube-short`
- Default branch: `main`
- Primary Skill path proposed: `.claude/skills/autonomous-animation-production/SKILL.md`
- Keep one primary Skill. Supporting engine code and workflow files are allowed, but do not create additional Skills or a user-facing animation app.
- Keep secrets out of source control. Use repository secrets only after the required services and permissions are confirmed.
- Public repository visibility is currently intended; do not commit private credentials, personal data, or licensed reference assets without permission.
