# Project guidance

This repository builds an automated, story-driven 2.5D animation production system.

## Before every task

1. Read this file and `.claude/skills/animation-production/SKILL.md`.
2. Inspect the current repository tree and the exact files involved.
3. Check the user's original production requirements available in the conversation. Do not replace them with assumptions.
4. Research current official documentation for the technology being changed. Prefer primary sources and verify API/version details.
5. State the intended change and its test before editing.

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
- Run `npm test` and any relevant targeted checks.
- Inspect the GitHub Actions result for the exact commit before reporting success.
- For visual changes, render and inspect actual frames. Metadata alone is not visual QA.
- Report what changed, what passed, what remains unverified, and the next bounded step.
- Never invent files, test results, visual quality, or completed production stages.

## Repository style

- Use clear filenames and direct TypeScript.
- Avoid duplicate instructions and long explanatory documents.
- Keep documentation concise and factual.
- Do not use bold formatting in repository documentation.
- Do not rename the repository or add unrelated frameworks.
