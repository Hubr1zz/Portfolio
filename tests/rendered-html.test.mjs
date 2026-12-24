import assert from "node:assert/strict";
import test from "node:test";

let workerModulePromise;

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  workerModulePromise ??= import(workerUrl.href);
  const { default: worker } = await workerModulePromise;
  return worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
}

async function htmlAt(path, status = 200) {
  const response = await render(path);
  assert.equal(response.status, status, path);
  return response.text();
}

test("server-renders the redesigned portfolio home", async () => {
  const html = await htmlAt("/");
  assert.match(html, /<title>Leon Zhou — Technical Designer<\/title>/i);
  assert.match(html, /class="home-intro/);
  assert.match(html, /Designing play<b class="intro-full-stop">\.<\/b>/);
  assert.match(html, /Building systems<b class="intro-full-stop">\.<\/b>/);
  assert.match(html, /class="intro-plane" aria-hidden="true"/);
  assert.match(html, /class="featured-section[^"]*"[^>]*id="work"/);
  assert.match(html, /href="\/projects\/zworkflow\/?"/);
  assert.match(html, /href="\/projects\/tactics-design\/?"/);
  assert.match(html, /href="\/projects\/action-chain-weaver\/?"/);
  assert.match(html, /ActionChainWeaver/);
  assert.doesNotMatch(html, /class="featured-card is-pending"/);
  assert.doesNotMatch(html, /class="other-teaser"/);
  assert.match(html, /href="\/other\/?"/);
  assert.match(html, /class="site-footer"/);
  assert.match(html, /leonzhouziang@gmail\.com/);
  assert.match(html, /href="\/resume\/Ziang-Zhou-Resume\.pdf"/);
  assert.match(html, /class="intro-action resume-action"/);
  assert.match(html, /class="intro-action explore-action"/);
  assert.doesNotMatch(html, /intro-action-index/);
  assert.match(html, /class="profile-name"><span>Leon<\/span> <span>Zhou<\/span><\/p>/);
  assert.match(html, />About Me<\/h2>/);
  assert.match(html, /I am currently pursuing an M\.S\. in Game Design and Development at the University of Southern California \(USC\)\./);
  assert.equal((html.match(/Game designer, gameplay programmer, but most importantly, game player\./g) ?? []).length, 1);
  assert.ok(html.indexOf(">About Me</h2>") < html.indexOf('id="work"'), "About Me should precede Selected work");
  assert.doesNotMatch(html, /PROFILE \/ NOTES|How I work/);
  assert.ok(html.indexOf('class="intro-action resume-action"') < html.indexOf('class="intro-action explore-action"'), "Resume should precede Explore");
  assert.match(html, /class="feature-cover"/);
  assert.match(html, /tactics-gameplay-overview\.webp/);
  assert.match(html, />Selected work</);
  assert.doesNotMatch(html, />Ideas, made tangible\.</);
  assert.doesNotMatch(html, /brand-mark[^>]*>LZ<\/span>/);
});

test("category pages contain overview cards and no reader chapters", async () => {
  const cases = [
    ["/technical", "Technical Projects — Leon Zhou", ["zWorkFlow", "ActionChainWeaver", "Interaction System", "Unity Editor Tools", "Procedural Locomotion", "Rendering studies"]],
    ["/games", "Game Projects — Leon Zhou", ["Fractal Shelter", "Ariadne", "Punch-in Rush", "Card &amp; Dice Hunt Prototype", "Outlaw’s Deadend", "Alive", "Top Hotpot"]],
    ["/design", "Design Projects — Leon Zhou", ["Tactical Game Design Document", "Comparative Game Analysis", "Design Breakdown Notes", "Ariadne"]],
  ];

  for (const [path, title, projectTitles] of cases) {
    const html = await htmlAt(path);
    assert.match(html, new RegExp(`<title>${title}</title>`, "i"));
    for (const project of projectTitles)
      assert.ok(html.includes(project), project);
    assert.match(html, /class="archive-header/);
    assert.match(html, /class="project-grid/);
    assert.match(html, /class="archive-decoration/);
    assert.doesNotMatch(html, /class="case-section|class="case-toc|class="project-reader|class="chapter-button/);
    assert.doesNotMatch(html, /href="#project-/);
  }
});

test("technical archive lists rendering studies as their own group", async () => {
  const html = await htmlAt("/technical");
  assert.ok(html.includes('id="project-rendering-studies"'), "rendering studies should be an archive group");
  assert.ok(!html.includes('<article id="project-rendering-studies"'), "rendering studies should not be a project card");
  assert.match(html, />Rendering studies<\/h2>/);
  assert.ok(html.includes("Pixel Marsh Water"), "the marsh water study should be listed");
  assert.match(html, /href="\/projects\/rendering-studies\/marsh-water\/?"/);
  assert.match(html, /href="\/projects\/rendering-studies\/grass-field\/?"/);
  for (const title of ["Smaller experiments", "Stylized Grass", "Depth-Based Water", "Desert Wind"])
    assert.ok(html.includes(title), `rendering experiment: ${title}`);
});

test("rendering studies hub lists the studies and each study has its own page", async () => {
  const hub = await htmlAt("/projects/rendering-studies");
  assert.ok(hub.includes("Pixel Marsh Water"), "hub should list the marsh water study");
  assert.match(hub, /href="\/projects\/rendering-studies\/marsh-water\/?"/);

  const html = await htmlAt("/projects/rendering-studies/marsh-water");
  assert.match(html, /<title>Pixel Marsh Water — Leon Zhou<\/title>/i);
  for (const title of ["Opaque base", "Depth and clarity", "Glints and reflections", "Duckweed and water lilies", "Wave-driven specular highlights"])
    assert.ok(html.includes(title), `version: ${title}`);
  assert.ok(html.includes("/videos/marsh-water/v1.mp4"), "the first version should be selected");
  assert.ok(html.includes("Technical notes"), "the notes section should render");
});

test("the grass field study breaks the effect down chapter by chapter", async () => {
  const hub = await htmlAt("/projects/rendering-studies");
  assert.match(hub, /href="\/projects\/rendering-studies\/grass-field\/?"/);

  const html = await htmlAt("/projects/rendering-studies/grass-field");
  assert.match(html, /<title>Wind-Swept Grass Field — Leon Zhou<\/title>/i);
  for (const id of ["pipeline", "distance", "blade-arc", "gusts", "palette", "slope-shadow", "sun-reach", "dots", "gold", "glow"]) {
    assert.ok(html.includes(`id="chapter-${id}"`), `grass chapter: ${id}`);
    assert.ok(html.includes(`href="#chapter-${id}"`), `grass chapter index: ${id}`);
  }
  assert.ok(html.includes("/videos/grass-field/gusts.mp4"), "the gust chapter should open on its clip");
  assert.doesNotMatch(html, /Technical notes|Five versions, one pond/);
});

test("the ink speed lines study offers slow motion on its transition clips", async () => {
  const hub = await htmlAt("/projects/rendering-studies");
  assert.match(hub, /href="\/projects\/rendering-studies\/ink-speed-lines\/?"/);

  const html = await htmlAt("/projects/rendering-studies/ink-speed-lines");
  assert.match(html, /<title>Ink Speed Lines — Leon Zhou<\/title>/i);
  for (const id of ["tone", "ink", "motion", "distance", "transition", "flare"]) {
    assert.ok(html.includes(`id="chapter-${id}"`), `ink chapter: ${id}`);
    assert.ok(html.includes(`href="#chapter-${id}"`), `ink chapter index: ${id}`);
  }
  assert.ok(html.includes("/videos/ink-speed-lines/enter.mp4"), "the transition chapter should open on its clip");
  assert.match(html, /aria-pressed="false"[^>]*>Slow motion 0\.25×<\/button>/);
});

test("the tactical design document keeps the GitHub vault link on its case page", async () => {
  const html = await htmlAt("/projects/tactics-design");
  assert.match(html, /GitHub design document/);
  assert.match(html, /GameDesignVault/);
  assert.match(html, /Legacy Notion document/);
  assert.match(html, /The game: from pillars to playable systems/);
  assert.match(html, /Six parts, one source of truth/);
  assert.match(html, /A Skills-driven AI maintenance workflow/);
  for (const id of ["gameplay-overview", "game-design", "vault-organization", "ai-workflow"])
    assert.ok(html.includes(`id="chapter-${id}"`), `tactical chapter: ${id}`);
  assert.doesNotMatch(html, /Browse the Obsidian vault/);
  assert.ok(html.includes("Obsidian"), "tactical case should identify the Obsidian vault");
  assert.ok(!/src="[^"]*(?:design-document|hunt-overview|hunt-design|hunt-systems|hunt-production)\.webp/.test(html), "tactical case should not render the old demo images");

  const notesHtml = await htmlAt("/projects/design-vault");
  assert.doesNotMatch(notesHtml, /GameDesignVault/);
});

test("direct project routes render full case studies", async () => {
  const html = await htmlAt("/projects/zworkflow");
  assert.match(html, /<title>zWorkFlow — Leon Zhou<\/title>/i);
  assert.match(html, /class="case-header/);
  assert.match(html, /class="case-summary/);
  for (const id of ["version-one", "version-one-lessons", "rebuild", "project-knowledge", "workbench-rework", "current-problems"])
    assert.ok(html.includes(`id="chapter-${id}"`), `zWorkFlow chapter: ${id}`);
  assert.match(html, /A workbench for building games with AI agents/);
  assert.match(html, /href="https:\/\/github\.com\/Hubr1zz\/zWorkFlow"/);
  assert.match(html, /href="https:\/\/github\.com\/Hubr1zz\/ZWorkFlow-App"/);
  assert.match(html, /Enlarge image:/);
});

test("ActionChainWeaver explains the execution model rather than presenting a quick-start tutorial", async () => {
  const html = await htmlAt("/projects/action-chain-weaver");
  for (const id of ["problem", "lifecycle", "composite", "reactors", "insertion", "outcomes"])
    assert.ok(html.includes(`id="chapter-${id}"`), `ActionChainWeaver chapter: ${id}`);
  for (const phrase of ["BeforeExecution", "AfterResolved", "ReactionGate", "Immediate", "Bottom"])
    assert.ok(html.includes(phrase), `ActionChainWeaver concept: ${phrase}`);
  assert.doesNotMatch(html, /Shortest start|Where to read the code|Usage boundaries/i);
});

test("editor tools case study distinguishes contributions from vSeries sources", async () => {
  const html = await htmlAt("/projects/editor-tools");
  assert.match(html, /Built on vSeries/);
  for (const label of ["vFavorites2", "vFolders2", "vHierarchy2", "vInspector2", "vTabs2"])
    assert.ok(html.includes(label), `vSeries attribution: ${label}`);
  for (const id of ["editor-navigation", "inspector-workflow", "compatibility", "editor-scene"])
    assert.ok(html.includes(`id="chapter-${id}"`), `editor chapter: ${id}`);
  for (const label of ["Shared interface", "Input and lifecycle", "Predictable activation", "Component tabs", "Child Components", "Unified settings", "Camera follow &amp; LookAt", "Rotation root", "Saved expansion"])
    assert.ok(html.includes(label), `editor content: ${label}`);
  assert.match(html, /Interface &amp; lifecycle changes/);
  assert.match(html, /Child Components window/);
});

test("image-backed cases keep real media and image-only expansion controls", async () => {
  const html = await htmlAt("/projects/punch-in-rush");
  assert.match(html, /id="chapter-punch-0"/);
  assert.match(html, /src="\/images\/portfolio\/punch-overview\.webp"/);
  assert.match(html, /<img[^>]*src="\/images\/portfolio\/punch-overview\.webp"[^>]*width="1600" height="731"/, "chapter images should declare their real pixel size");
  assert.match(html, /class="media-expand"/);
  assert.match(html, /aria-label="Enlarge image: From combat study to morning commute"/);
  assert.match(html, /class="image-dialog"/);
});

test("Fractal Shelter links its playable build from the header and the levels chapter", async () => {
  const html = await htmlAt("/projects/fractal-shelter");
  const header = html.slice(html.indexOf('class="case-header'), html.indexOf("</header>", html.indexOf('class="case-header')));
  assert.match(header, /<a href="https:\/\/leon-zhou\.itch\.io\/fractalshelterprototype"[^>]*>.*?Play on Itch\.io/);
  const levels = html.slice(html.indexOf('id="chapter-levels"'), html.indexOf('id="chapter-pipeline"'));
  assert.match(levels, /href="https:\/\/leon-zhou\.itch\.io\/fractalshelterprototype"[^>]*><span>Play the prototype in your browser<\/span>/);
});

test("document pages render as enlargeable thumbnails with a PDF download", async () => {
  const html = await htmlAt("/projects/fractal-shelter");
  const chapter = html.slice(html.indexOf('id="chapter-pitch-handbook"'));
  assert.match(chapter, /class="case-media case-pages"/);
  assert.equal((chapter.match(/aria-label="Enlarge image: /g) ?? []).length, 5, "every page should open in the image dialog");
  assert.match(chapter, /<img[^>]*src="\/images\/portfolio\/fractal-shelter-handbook-essence\.webp"[^>]*width="1600" height="2262"/);
  assert.match(chapter, /<a class="case-source-link details-action" href="\/documents\/fractal-shelter-pitch-handbook\.pdf" download="">/);
  assert.match(html, /class="image-dialog"/);
});

test("Ariadne is listed under both Game and Design Projects and opens one case page", async () => {
  for (const [path, index] of [["/games", "02"], ["/design", "04"]]) {
    const html = await htmlAt(path);
    const card = html.slice(html.indexOf('<article id="project-ariadne"'), html.indexOf("</article>", html.indexOf('<article id="project-ariadne"')));
    assert.match(card, /href="\/projects\/ariadne\/?"/, path);
    assert.match(card, new RegExp(`<span>${index}</span>`), path);
  }
  const html = await htmlAt("/projects/ariadne");
  for (const id of ["record-maze", "second-surprise", "strike-dots", "sound-ripple", "dot-response", "ink-performance"])
    assert.ok(html.includes(`id="chapter-${id}"`), `Ariadne chapter: ${id}`);
  assert.match(html, /href="https:\/\/pub-30230b5a750a48db8189dfdc8e9b6e27\.r2\.dev\/ariadne-playthrough-web\.mp4"/, "Ariadne should link its playthrough video");
});

test("article collection renders comparative essays without media", async () => {
  const html = await htmlAt("/projects/comparative-writing");
  const mainHtml = html.slice(html.indexOf("<main"), html.lastIndexOf("</main>") + "</main>".length);
  for (const title of ["Elden Ring and the Souls-like formula", "League of Legends / Dota: systems and strategy", "League of Legends Design", "Delta Force: improving Operations"])
    assert.ok(mainHtml.includes(title), `article title: ${title}`);
  for (const id of ["elden-ring", "lol-dota", "league-of-legends-design", "delta-force-operations"])
    assert.ok(mainHtml.includes(`id="chapter-${id}"`), `article chapter: ${id}`);
  assert.ok((mainHtml.match(/href="https:\/\/docs\.qq\.com\/doc\/DWkdJTnVvUURTRHpU"/g) ?? []).length === 1, "Elden Ring article link should appear once");
  assert.ok((mainHtml.match(/href="https:\/\/docs\.qq\.com\/doc\/DWm5td0ZHUVBDem9v"/g) ?? []).length === 1, "LoL / Dota article link should appear once");
  assert.equal((mainHtml.match(/href="https:\/\/leonzhouziang\.notion\.site\/League-of-Legends-Design-37cca75016908037a9f0de4373febf4f"/g) ?? []).length, 1, "League of Legends Design article link should appear once");
  assert.equal((mainHtml.match(/Read article/g) ?? []).length, 3, "published article cards should expose Read article");
  assert.ok((mainHtml.match(/Open draft/g) ?? []).length === 1, "the draft article should expose Open draft");
  assert.equal((mainHtml.match(/https:\/\/leonzhouziang\.notion\.site\/3bcca75016908087918ee4822ddd7aed\?pvs=73/g) ?? []).length, 1, "draft Notion article link should appear once");
  assert.ok(!/class="case-media|class="image-dialog"/.test(mainHtml), "article collection should not render media");
  const caseHeader = mainHtml.slice(mainHtml.indexOf('class="case-header'), mainHtml.indexOf("</header>") + "</header>".length);
  assert.ok(!caseHeader.includes('class="project-links"'), "article header should not render project links");

  const notesHtml = await htmlAt("/projects/design-vault");
  assert.match(notesHtml, /Notion notebook/);
  assert.doesNotMatch(notesHtml, /class="case-layout|class="case-toc|class="case-media|class="image-dialog"/);
});

test("all known project slugs pre-render and unknown slugs return framework 404", async () => {
  const slugs = [
    "zworkflow", "interaction", "editor-tools", "procedural-motion", "rendering-studies",
    "fractal-shelter", "ariadne", "punch-in-rush", "card-dice-hunt-prototype", "outlaws-dead-end", "alive", "top-hotpot",
    "tactics-design", "comparative-writing", "design-vault",
  ];
  for (const slug of slugs)
    assert.equal((await render(`/projects/${slug}`)).status, 200, slug);
  await htmlAt("/projects/not-a-real-project", 404);
});

test("other routes render the games library and side-project gallery", async () => {
  const other = await htmlAt("/other");
  assert.match(other, /<title>Other — Leon Zhou<\/title>/i);
  assert.match(other, /OFF THE CLOCK/);
  const projects = await htmlAt("/other/projects");
  assert.match(projects, /Market Watch, Undercover/);
  assert.match(projects, /unity-market-watch-profiler\.webp/);
  assert.match(projects, /RefBox/);
  assert.match(projects, /refbox-library\.webp/);
  assert.match(other, /Market Watch, Undercover/, "Other should open on its projects tab");
  assert.ok(other.indexOf("/other/projects") < other.indexOf("/other/games"), "Other Projects should be the first tab");
  for (const title of ["Experimental effects", "Stylized Grass", "Depth-Based Water", "Desert Wind"])
    assert.ok(!projects.includes(title), `rendering experiment left in Other: ${title}`);
  assert.doesNotMatch(projects, /<video\b/);
  assert.doesNotMatch(other, /01 \/ PLAY HISTORY/);
  assert.doesNotMatch(projects, /02 \/ WORKBENCH/);
});
