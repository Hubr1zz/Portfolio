// Uploads an encoded MP4 to the portfolio R2 bucket with wrangler and prints its public URL.
// One-time setup: npx wrangler login. Existing keys are never overwritten unless --force, because published pages may link them.
// Usage: npm run video:upload -- <file.mp4> [--key name.mp4] [--force]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { stat } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { r2Bucket, r2PublicBase, videoKeyPattern } from "./video-config.mjs";

const rootDirectory = fileURLToPath(new URL("..", import.meta.url));
const wranglerEntry = resolve(rootDirectory, "node_modules/wrangler/bin/wrangler.js");
const { values, positionals } = parseArgs({ allowPositionals: true, options: { key: { type: "string" }, force: { type: "boolean", default: false } } });

function fail(message) {
  console.error(message);
  process.exit(1);
}

async function publicHead(url) {
  const response = await fetch(url, { method: "HEAD" });
  return { ok: response.ok, status: response.status, length: Number(response.headers.get("content-length")) };
}

const file = positionals[0];
if (!file || !existsSync(file) || !file.toLowerCase().endsWith(".mp4"))
  fail("Usage: npm run video:upload -- <file.mp4> [--key name.mp4] [--force]");
if (!existsSync(wranglerEntry))
  fail("wrangler is not installed; run npm install first.");
const key = values.key ?? basename(file).toLowerCase();
if (!videoKeyPattern.test(key))
  fail(`Key "${key}" must be lowercase kebab-case ending in .mp4; pass --key to choose one.`);

const url = `${r2PublicBase}/${key}`;
if ((await publicHead(url)).ok && !values.force)
  fail(`${url} already exists. Pick another --key, or pass --force to replace it (pages linking the old file will show the new one).`);

const { size } = await stat(file);
console.log(`Uploading ${(size / 1024 / 1024).toFixed(1)} MB to ${r2Bucket}/${key} …`);
const upload = spawnSync(process.execPath, [wranglerEntry, "r2", "object", "put", `${r2Bucket}/${key}`, "--file", resolve(file), "--content-type", "video/mp4", "--cache-control", "public, max-age=604800", "--remote"], { stdio: "inherit" });
if (upload.status !== 0)
  fail("Upload failed. If wrangler reported an authentication error, run npx wrangler login and try again.");

const check = await publicHead(url);
if (!check.ok || check.length !== size)
  fail(`Uploaded, but ${url} answered ${check.status} with ${check.length} bytes instead of ${size}.`);
console.log(`Public URL: ${url}`);
