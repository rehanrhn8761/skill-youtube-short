import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  compileEpisodeCamera,
  evaluateEpisodeCamera,
} from "../src/episode/camera-adapter.ts";

function parseFrames(value: string): number[] {
  const parts = value.split(",");
  if (parts.length === 0 || parts.some((part) => part.trim() === "")) {
    throw new Error("frame list must be comma-separated non-negative integers");
  }

  const frames = parts.map((part) => Number(part.trim()));
  if (!frames.every((frame) => Number.isInteger(frame) && frame >= 0)) {
    throw new Error("frame list must contain only non-negative integers");
  }

  return [...new Set(frames)];
}

function main(args: string[]): void {
  if (args.length < 1 || args.length > 2) {
    throw new Error(
      "usage: npm run episode:camera -- <episode.json> [frame,frame,...]",
    );
  }

  const episodePath = resolve(args[0]);
  const episode = JSON.parse(readFileSync(episodePath, "utf8")) as unknown;
  const timeline = compileEpisodeCamera(episode);
  const frameCount = Math.ceil((timeline.durationMs * timeline.fps) / 1000);
  const frames = args[1]
    ? parseFrames(args[1])
    : [...new Set([0, Math.max(0, frameCount - 1)])];

  const samples = frames.map((frame) => ({
    frame,
    timeMs: (frame * 1000) / timeline.fps,
    pose: evaluateEpisodeCamera(timeline, frame),
  }));

  process.stdout.write(JSON.stringify({
    fps: timeline.fps,
    durationMs: timeline.durationMs,
    samples,
  }, null, 2) + "\n");
}

try {
  main(process.argv.slice(2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(message + "\n");
  process.exitCode = 1;
}
