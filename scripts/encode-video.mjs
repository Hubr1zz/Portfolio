// Encodes a recording for the web (H.264, yuv420p, faststart, no audio by default) and extracts a WebP poster.
// Files within the local limit go to public/videos; larger ones go to .video-r2/ for `npm run video:upload`.
// --dir groups a project's clips: public/videos/<dir>/<name>.mp4 with the poster at public/images/<dir>/<name>.webp.
// Usage: npm run video:encode -- <input> --name <slug> [--dir <project>] [--start 0] [--duration 8] [--width 1920] [--crf 23] [--poster-at 1] [--pixel] [--audio]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, rename, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { localVideoLimitBytes, r2StagingDirectory, videoKeyPattern } from "./video-config.mjs";

const rootDirectory = fileURLToPath(new URL("..", import.meta.url));
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: "string" },
    dir: { type: "string" },
    start: { type: "string" },
    duration: { type: "string" },
    width: { type: "string", default: "1920" },
    crf: { type: "string", default: "23" },
    "poster-at": { type: "string", default: "1" },
    pixel: { type: "boolean", default: false },
    audio: { type: "boolean", default: false },
  },
});

function fail(message) {
  console.error(message);
  process.exit(1);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.error)
    fail(`${command} could not start (${result.error.message}). Install FFmpeg and add it to PATH.`);
  if (result.status !== 0)
    fail(`${command} failed:\n${result.stderr}`);
  return result.stdout;
}

const input = positionals[0];
if (!input || !existsSync(input))
  fail("Usage: npm run video:encode -- <input> --name <slug> [--dir <project>] [--start s] [--duration s] [--width px] [--crf n] [--poster-at s] [--pixel] [--audio]");
if (!values.name || !videoKeyPattern.test(`${values.name}.mp4`))
  fail("--name must be a lowercase kebab-case slug, e.g. v1 or water-v1-opaque");
if (values.dir && !videoKeyPattern.test(`${values.dir}.mp4`))
  fail("--dir must be a lowercase kebab-case slug, e.g. marsh-water");

const videoPath = values.dir ? `/videos/${values.dir}/${values.name}.mp4` : `/videos/${values.name}.mp4`;
const posterPath = values.dir ? `/images/${values.dir}/${values.name}.webp` : `/images/videos/${values.name}.webp`;
// R2 keys are flat, so the project folder becomes a prefix of the file name.
const r2FileName = values.dir ? `${values.dir}-${values.name}.mp4` : `${values.name}.mp4`;
const localFile = resolve(rootDirectory, "public" + videoPath);
const posterFile = resolve(rootDirectory, "public" + posterPath);
await mkdir(dirname(localFile), { recursive: true });
await mkdir(dirname(posterFile), { recursive: true });

// Pixel art keeps hard edges when it has to be downscaled; everything else uses Lanczos. Sources narrower than --width are not upscaled.
const scaleFlags = values.pixel ? "neighbor" : "lanczos";
const trim = [...(values.start ? ["-ss", values.start] : []), "-i", resolve(input), ...(values.duration ? ["-t", values.duration] : [])];
const audio = values.audio ? ["-c:a", "aac", "-b:a", "128k"] : ["-an"];
run("ffmpeg", ["-v", "error", "-y", ...trim, "-vf", `scale='min(${values.width},iw)':-2:flags=${scaleFlags}`, "-c:v", "libx264", "-preset", "slow", "-crf", values.crf, "-pix_fmt", "yuv420p", "-movflags", "+faststart", ...audio, localFile]);
run("ffmpeg", ["-v", "error", "-y", "-ss", values["poster-at"], "-i", localFile, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82", posterFile]);
const [width, height] = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", localFile]).trim().split(",").map(Number);
const { size } = await stat(localFile);
const megabytes = (size / 1024 / 1024).toFixed(1);

let video = videoPath;
if (size > localVideoLimitBytes) {
  const stagedFile = resolve(rootDirectory, r2StagingDirectory, r2FileName);
  await mkdir(dirname(stagedFile), { recursive: true });
  await rename(localFile, stagedFile);
  video = `<R2 URL printed by: npm run video:upload -- ${r2StagingDirectory}/${r2FileName}>`;
  console.log(`${megabytes} MB is over the ${localVideoLimitBytes / 1024 / 1024} MB repository limit, so the video was moved to ${r2StagingDirectory}/${r2FileName}. Upload it with npm run video:upload, or re-encode shorter or with a higher --crf.`);
} else {
  console.log(`${megabytes} MB, kept in public${videoPath}.`);
}
console.log(`Poster: public${posterPath} (${width}×${height})`);
console.log(JSON.stringify({ src: video, poster: posterPath, width, height }, null, 2));
