import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compileEpisodeRenderManifest } from "../src/episode/render-manifest.ts";

function fail(message: string): never {
  throw new Error(message);
}

function run(
  command: string,
  args: string[],
  stage: string,
  capture = false,
): string {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    stdio: capture ? "pipe" : "inherit",
    maxBuffer: 16 * 1024 * 1024,
  });

  if (result.error) {
    fail(stage + ": " + result.error.message);
  }
  if (result.status !== 0) {
    const details = capture ? result.stderr : "";
    fail(stage + " failed with exit code " + String(result.status) + (details ? ": " + details : ""));
  }
  return capture ? result.stdout : "";
}

function evenDimension(value: number, scale: number): number {
  return Math.max(2, Math.round((value * scale) / 2) * 2);
}

function main(args: string[]): void {
  if (args.length < 2 || args.length > 3) {
    fail(
      "usage: npm run episode:preview -- <episode.json> <output.mp4> [scale 0-1]",
    );
  }

  const episodePath = resolve(args[0]);
  const outputPath = resolve(args[1]);
  const scale = args[2] === undefined ? 1 : Number(args[2]);

  if (!outputPath.toLowerCase().endsWith(".mp4")) {
    fail("output path must end in .mp4");
  }
  if (!Number.isFinite(scale) || scale <= 0 || scale > 1) {
    fail("scale must be greater than 0 and no greater than 1");
  }

  const episode = JSON.parse(readFileSync(episodePath, "utf8")) as unknown;
  const manifest = compileEpisodeRenderManifest(episode);
  const width = evenDimension(manifest.width, scale);
  const height = evenDimension(manifest.height, scale);
  const tempDirectory = mkdtempSync(resolve(tmpdir(), "episode-preview-"));
  const manifestPath = resolve(tempDirectory, "render-manifest.json");
  const framesDirectory = resolve(tempDirectory, "frames");
  const blenderScript = fileURLToPath(
    new URL("./render_episode_preview.py", import.meta.url),
  );

  try {
    mkdirSync(framesDirectory, { recursive: true });
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(manifestPath, JSON.stringify(manifest));

    run("blender", [
      "--background",
      "--factory-startup",
      "--python-exit-code",
      "1",
      "--python",
      blenderScript,
      "--",
      "--manifest",
      manifestPath,
      "--output-dir",
      framesDirectory,
      "--scale",
      String(scale),
    ], "Blender preview render");

    run("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-framerate",
      String(manifest.fps),
      "-start_number",
      "1",
      "-i",
      resolve(framesDirectory, "frame_%06d.png"),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      outputPath,
    ], "MP4 preview encoding");

    const probe = run("ffprobe", [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=codec_name,width,height,r_frame_rate",
      "-show_entries",
      "format=duration",
      "-of",
      "json",
      outputPath,
    ], "MP4 metadata validation", true);
    const metadata = JSON.parse(probe) as {
      streams?: Array<{
        codec_name?: string;
        width?: number;
        height?: number;
        r_frame_rate?: string;
      }>;
      format?: { duration?: string };
    };
    const video = metadata.streams?.[0];
    const [rateNumerator, rateDenominator] = (video?.r_frame_rate ?? "").split("/").map(Number);
    const outputFps = rateNumerator / rateDenominator;
    const duration = Number(metadata.format?.duration);

    if (
      video?.codec_name !== "h264" ||
      video.width !== width ||
      video.height !== height ||
      !Number.isFinite(outputFps) ||
      Math.abs(outputFps - manifest.fps) > 0.001 ||
      !Number.isFinite(duration) ||
      Math.abs(duration - manifest.frameCount / manifest.fps) > 1 / manifest.fps + 0.01
    ) {
      fail("MP4 metadata does not match the compiled episode render manifest");
    }

    run("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      outputPath,
      "-f",
      "null",
      "-",
    ], "MP4 decode validation");

    process.stdout.write(JSON.stringify({
      output: outputPath,
      episodeId: manifest.episodeId,
      width,
      height,
      fps: manifest.fps,
      frames: manifest.frameCount,
      durationSeconds: duration,
      videoCodec: video.codec_name,
      audio: "not included in preview",
    }, null, 2) + "\n");
  } finally {
    rmSync(tempDirectory, { recursive: true, force: true });
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(message + "\n");
  process.exitCode = 1;
}
