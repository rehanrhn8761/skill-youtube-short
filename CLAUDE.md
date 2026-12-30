# Project guidance

This repository builds an automated, story-driven 2.5D animation production system.

## Start here

- Read [the animation-production skill](.claude/skills/animation-production/SKILL.md).
- Read [its production requirements](.claude/skills/animation-production/references/production-requirements.md) before changing production code.
- Read `AGENTS.md` and inspect the live repository before every change.

## Claude Free use

The skill can also be uploaded to Claude Free as a ZIP containing its skill folder and reference files. Enable code execution and file creation, then upload it from Claude's Skills area.

In Claude chat, use the skill to create episode content and production inputs: story, narration, storyboard, shot directions, character and environment descriptions, sound cues, captions, and structured episode data. Do not assume Claude Code, terminal access, or direct GitHub write access.

Claude chat output is not automatically a finished video. The repository's render workflow must produce an MP4, and the MP4 must be checked before calling an episode complete. If the render pipeline is not implemented or cannot be run, state that clearly.

## Project rules

- The story decides locations, objects, characters, and events.
- The supplied town image is a visual-style reference, not a mandatory scene layout.
- Preserve the stylized 3D environment and illustrated 2D character direction.
- Evaluate animation from frame numbers. Never use wall-clock time or `requestAnimationFrame` as the source of rendered state.
- Seed all procedural variation. The same frame and inputs must produce the same result.
- Keep camera paths per shot. Do not use one global camera move for the whole video.
- Keep modules small, typed, and responsible for one concern.
- Add tests for behavior and invalid inputs. Do not claim a feature works from types or documentation alone.
- Prefer open-source tools and measure GitHub Actions render cost before increasing render complexity.
- Keep secrets out of source files and logs.
- Do not add Claude API, AI video generation, or cloud GPU dependencies without explicit technical need and approval.

## Working method

- Make one coherent, reviewable change at a time.
- Read related code and tests before editing.
- Run `npm test` and relevant targeted checks.
- Inspect the GitHub Actions result for the exact commit before reporting success.
- For visual changes, render and inspect actual frames. Metadata alone is not visual QA.
- Report what changed, what passed, what remains unverified, and the next bounded step.
- Never invent files, test results, workflow results, or completed production stages.

## Repository style

- Use clear filenames and direct TypeScript.
- Avoid duplicate instructions and long explanatory documents.
- Keep documentation concise and factual.
- Do not use bold formatting in repository documentation.
- Do not rename the repository or add unrelated frameworks.
