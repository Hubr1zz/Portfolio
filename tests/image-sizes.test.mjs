import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function importTs(path) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
  return import(`data:text/javascript;charset=utf-8,${encodeURIComponent(output)}`);
}

const { flatProjects, getBoardItems } = await importTs("../app/portfolio-data.ts");
const { renderingProjects } = await importTs("../app/rendering-projects-data.ts");

// Canvas size from the WebP header: lossy (VP8), lossless (VP8L) or extended (VP8X).
async function webpSize(src) {
  const bytes = await readFile(new URL("../public" + src, import.meta.url));
  assert.equal(bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12), "RIFFWEBP", src);
  const chunk = bytes.toString("ascii", 12, 16);
  if (chunk === "VP8X")
    return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  if (chunk === "VP8L") {
    assert.equal(bytes[20], 0x2f, src);
    const bits = bytes.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
  }
  assert.equal(chunk, "VP8 ", src);
  assert.equal(bytes.readUIntBE(23, 3), 0x9d012a, src);
  return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

function declaredImages(project) {
  const gallery = (project.gallery ?? []).map((image, index) => ({ where: "gallery." + index, src: image.src, size: [image.width, image.height] }));
  const cover = project.image ? [{ where: "image", src: project.image, size: [project.imageWidth, project.imageHeight] }] : [];
  const chapters = getBoardItems(project).filter((item) => item.image).flatMap((item) => [item.image, item.imageZh].filter(Boolean).map((src) => ({ where: "section." + item.id, src, size: [item.imageWidth, item.imageHeight] })));
  const pages = getBoardItems(project).flatMap((item) => (item.pages ?? []).map((page, index) => ({ where: "section." + item.id + ".pages." + index, src: page.src, size: [page.width, page.height] })));
  return [...gallery, ...cover, ...chapters, ...pages].map((image) => ({ ...image, where: project.id + "." + image.where }));
}

test("every project image declares the pixel size of its WebP file", async () => {
  const images = flatProjects.flatMap(declaredImages);
  assert.ok(images.some((image) => image.where.includes(".section.")), "chapter images should be checked");
  for (const { where, src, size } of images)
    assert.deepEqual(size, await webpSize(src), `${where} (${src})`);
});

test("every rendering study poster declares the pixel size of its WebP file", async () => {
  const clips = renderingProjects.flatMap((project) => [{ where: project.id + ".cover", clip: project.cover }, ...(project.versions ?? []).map((version) => ({ where: project.id + ".versions." + version.id, clip: version.clip })), ...(project.chapters ?? []).flatMap((chapter) => chapter.states.filter((state) => state.clip).map((state) => ({ where: `${project.id}.chapters.${chapter.id}.${state.id}`, clip: state.clip })))]);
  assert.ok(clips.length > 0, "rendering study clips should be checked");
  for (const { where, clip } of clips)
    assert.deepEqual([clip.width, clip.height], await webpSize(clip.poster), `${where} (${clip.poster})`);
});

test("every rendering study chapter shows a figure per state and declares its images' pixel size", async () => {
  const chapters = renderingProjects.flatMap((project) => (project.chapters ?? []).map((chapter) => ({ ...chapter, where: `${project.id}.chapters.${chapter.id}` })));
  assert.ok(chapters.length > 0, "rendering study chapters should be checked");
  for (const { where, initialState, states } of chapters) {
    assert.ok(states.some((state) => state.id === initialState), `${where}: initialState "${initialState}" is not one of its states`);
    for (const { id, image, clip } of states) {
      assert.ok(Boolean(image) !== Boolean(clip), `${where}.${id} needs either an image or a clip`);
      if (image)
        assert.deepEqual([image.width, image.height], await webpSize(image.src), `${where}.${id} (${image.src})`);
    }
  }
});
