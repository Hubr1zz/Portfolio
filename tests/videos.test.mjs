import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";
import { localVideoLimitBytes, r2PublicBase } from "../scripts/video-config.mjs";

async function importTs(path) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return import(`data:text/javascript;charset=utf-8,${encodeURIComponent(output)}`);
}

const { flatProjects, getBoardItems } = await importTs("../app/portfolio-data.ts");
const { sideProjects } = await importTs("../app/other-projects-data.ts");
const { renderingProjects, renderingSketches } = await importTs("../app/rendering-projects-data.ts");

const publicUrl = (src) => new URL("../public" + src, import.meta.url);

// Top-level MP4 boxes in file order; `moov` before `mdat` means playback can start before the whole file downloads.
async function topLevelBoxes(src) {
  const bytes = await readFile(publicUrl(src));
  const boxes = [];
  for (let offset = 0; offset + 8 <= bytes.length;) {
    const size = bytes.readUInt32BE(offset);
    boxes.push(bytes.toString("ascii", offset + 4, offset + 8));
    if (size === 0)
      break;
    offset += size === 1 ? Number(bytes.readBigUInt64BE(offset + 8)) : size;
  }
  return boxes;
}

const chapterVideos = flatProjects.flatMap((project) => getBoardItems(project).filter((item) => item.video).map((item) => ({ ...item, where: `${project.id}.section.${item.id}` })));
// Rendering study clips use the RenderingClip shape; map them onto the chapter field names so both are checked alike.
const renderingVideos = renderingProjects.flatMap((project) => [{ id: "cover", clip: project.cover }, ...(project.versions ?? []), ...(project.chapters ?? []).flatMap((chapter) => chapter.states.filter((state) => state.clip))].map(({ id, clip }) => ({ video: clip.src, videoPoster: clip.poster, videoAlt: clip.alt, videoWidth: clip.width, videoHeight: clip.height, where: `${project.id}.${id}` })));
const sideVideos = [...sideProjects, ...renderingSketches].flatMap((project) => project.media.filter((media) => media.kind === "video").map((media) => ({ video: media.src, where: `${project.id}.media.${media.id}` })));

test("chapter and rendering study videos declare a poster, alt text and size", () => {
  assert.ok(renderingVideos.length > 0, "rendering study clips should be checked");
  for (const item of [...chapterVideos, ...renderingVideos]) {
    assert.ok(item.videoAlt, `${item.where} needs videoAlt`);
    assert.ok(item.videoWidth && item.videoHeight, `${item.where} needs videoWidth and videoHeight`);
    assert.ok(item.videoPoster?.endsWith(".webp") && existsSync(publicUrl(item.videoPoster)), `${item.where} needs a WebP videoPoster in public`);
  }
});

test("local videos stay within the repository limit and start streaming early; larger ones come from R2", async () => {
  for (const { video, where } of [...chapterVideos, ...renderingVideos, ...sideVideos]) {
    if (/^https?:/.test(video)) {
      assert.ok(video.startsWith(r2PublicBase + "/"), `${where}: remote videos must be on the portfolio R2 bucket (${video})`);
      continue;
    }
    assert.ok(video.startsWith("/videos/") && existsSync(publicUrl(video)), `${where}: ${video} must exist in public/videos`);
    const { size } = await stat(publicUrl(video));
    assert.ok(size <= localVideoLimitBytes, `${where}: ${video} is ${(size / 1024 / 1024).toFixed(1)} MB; upload it to R2 with npm run video:upload`);
    const boxes = await topLevelBoxes(video);
    assert.ok(boxes.indexOf("moov") < boxes.indexOf("mdat"), `${where}: ${video} needs -movflags +faststart (npm run video:encode does this)`);
  }
});
