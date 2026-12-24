"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import { assetPath, InternalLink } from "./portfolio-links";
import { BackLink, CaseBullets, CaseContents, categoryMeta, PortfolioShell } from "./portfolio";
import { getProjectBySlug, type Project } from "./portfolio-data";
import { getRenderingProject, type RenderingChapter, type RenderingClip, type RenderingNote, type RenderingProject, type RenderingVersion } from "./rendering-projects-data";
import { useI18n } from "./i18n";

function twoDigits(value: number) {
  return String(value).padStart(2, "0");
}

function playUnlessReducedMotion(video: HTMLVideoElement | null) {
  if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  video.play().catch(() => {});
}

function RenderingVideo({ clip, videoRef }: { clip: RenderingClip; videoRef: RefObject<HTMLVideoElement | null> }) {
  const { t } = useI18n();
  const [slow, setSlow] = useState(false);
  const rate = slow && clip.slowRate ? clip.slowRate : 1;

  // The default rate is set too, because the browser goes back to it whenever the clip loads.
  useEffect(() => {
    if (!videoRef.current)
      return;
    videoRef.current.defaultPlaybackRate = rate;
    videoRef.current.playbackRate = rate;
  }, [clip.src, rate, videoRef]);

  function toggleSlow() {
    setSlow(!slow);
    playUnlessReducedMotion(videoRef.current);
  }

  const video = <video key={clip.src} ref={videoRef} src={assetPath(clip.src)} poster={assetPath(clip.poster)} width={clip.width} height={clip.height} muted playsInline controls preload="metadata" aria-label={clip.alt}><track kind="captions" /><a href={assetPath(clip.src)}>{t("rendering.openVideo")}</a></video>;
  if (!clip.slowRate)
    return video;
  return (
    <>
      {video}
      <div className="rendering-gallery-controls rendering-video-controls">
        <button type="button" aria-pressed={slow} onClick={toggleSlow}>{t("rendering.slowMotion", { rate: clip.slowRate })}</button>
      </div>
    </>
  );
}

// Picks one clip or picture of a set. Only a selection the visitor made starts a clip; the first one waits for the play button.
function useSelection(initialIndex: number) {
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playSelectedRef = useRef(false);

  useEffect(() => {
    if (!playSelectedRef.current)
      return;
    playSelectedRef.current = false;
    playUnlessReducedMotion(videoRef.current);
  }, [selectedIndex]);

  function select(index: number) {
    playSelectedRef.current = true;
    setSelectedIndex(index);
  }

  return { selectedIndex, select, videoRef };
}

function RenderingVersions({ versions }: { versions: RenderingVersion[] }) {
  const { t } = useI18n();
  const { selectedIndex, select: selectVersion, videoRef: versionRef } = useSelection(0);
  const selected = versions[selectedIndex];
  return (
    <section className="case-section" id="chapter-iterations">
      <header className="case-section-heading reading-surface">
        <span>01</span>
        <h2>{t("rendering.iterations")}</h2>
      </header>
      <div className="rendering-gallery-strip" aria-label={t("rendering.versions")}>
        {versions.map((version, index) => <button key={version.id} type="button" aria-pressed={selectedIndex === index} onClick={() => selectVersion(index)}>
          <Image src={assetPath(version.clip.poster)} alt="" width={240} height={135} sizes="120px" unoptimized />
          <span className="reading-surface">{version.version} · {version.title}</span>
        </button>)}
      </div>
      <div className="rendering-gallery-controls">
        <button type="button" onClick={() => selectVersion(selectedIndex - 1)} disabled={selectedIndex === 0} aria-label={t("rendering.previousVersion")}>{t("gallery.previous")}</button>
        <button type="button" onClick={() => selectVersion(selectedIndex + 1)} disabled={selectedIndex === versions.length - 1} aria-label={t("rendering.nextVersion")}>{t("gallery.next")}</button>
      </div>
      <div className="case-media"><RenderingVideo clip={selected.clip} videoRef={versionRef} /></div>
      <div className="case-copy reading-surface">
        <div className="article-card-meta"><span>{twoDigits(selectedIndex + 1)} / {twoDigits(versions.length)}</span><span>{selected.version}</span></div>
        <p className="case-lead">{selected.description}</p>
        <CaseBullets bullets={selected.bullets} />
      </div>
    </section>
  );
}

function RenderingNotes({ notes }: { notes: RenderingNote[] }) {
  const { t } = useI18n();
  return (
    <section className="case-section" id="chapter-notes">
      <header className="case-section-heading reading-surface">
        <span>02</span>
        <h2>{t("rendering.notes")}</h2>
      </header>
      <div className="case-copy reading-surface">
        <p className="case-lead">{t("rendering.notesLead")}</p>
        <CaseBullets bullets={notes} />
      </div>
    </section>
  );
}

// One effect: a strip of thumbnails swaps the figure between states of the same view, then the copy explains the difference.
function RenderingChapterSection({ chapter, index }: { chapter: RenderingChapter; index: number }) {
  const { t } = useI18n();
  const { selectedIndex, select, videoRef } = useSelection(Math.max(0, chapter.states.findIndex((state) => state.id === chapter.initialState)));
  const { image, clip } = chapter.states[selectedIndex];
  const stripRef = useRef<HTMLDivElement>(null);

  // On narrow screens the strip scrolls sideways; keep the selected thumbnail in view, including the initial one.
  useEffect(() => {
    const strip = stripRef.current;
    const button = strip?.children[selectedIndex];
    if (!strip || !button)
      return;
    const stripBox = strip.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    strip.scrollLeft += buttonBox.left + buttonBox.width / 2 - stripBox.left - stripBox.width / 2;
  }, [selectedIndex]);

  return (
    <section tabIndex={-1} className={"case-section" + (index % 2 === 1 ? " is-flipped" : "")} id={"chapter-" + chapter.id}>
      <header className="case-section-heading reading-surface">
        <span>{twoDigits(index + 1)}</span>
        <h2>{chapter.title}</h2>
      </header>
      <div ref={stripRef} className="rendering-gallery-strip" role="group" aria-label={t("rendering.comparison", { title: chapter.title })}>
        {chapter.states.map((state, stateIndex) => <button key={state.id} type="button" aria-pressed={selectedIndex === stateIndex} onClick={() => select(stateIndex)}>
          <Image src={assetPath(state.clip?.poster ?? state.image?.src ?? "")} alt="" width={240} height={135} sizes="120px" unoptimized />
          <span className="reading-surface">{state.label}</span>
        </button>)}
      </div>
      <div className="case-media">
        {clip && <RenderingVideo clip={clip} videoRef={videoRef} />}
        {image && <Image src={assetPath(image.src)} alt={image.alt} width={image.width} height={image.height} sizes="(max-width: 1440px) 100vw, 1376px" unoptimized />}
      </div>
      <div className="case-copy reading-surface">
        <p className="case-lead">{chapter.description}</p>
        <p>{chapter.details}</p>
        <CaseBullets bullets={chapter.bullets} />
      </div>
    </section>
  );
}

// A study page: the case header, the finished look as the hero clip, then either a version switcher with technical notes or one chapter per effect.
function RenderingStudyContent({ study, hub }: { study: RenderingProject; hub: Project }) {
  const { localizeProject, localizeRenderingProject, localizeTab, t } = useI18n();
  const project = useMemo(() => localizeRenderingProject(study), [localizeRenderingProject, study]);
  const hubTitle = localizeProject(hub).title;
  const meta = localizeTab(categoryMeta("technical"));
  const heroRef = useRef<HTMLVideoElement>(null);

  useEffect(() => playUnlessReducedMotion(heroRef.current), []);

  return (
    <>
      <header className="case-header">
        <nav className="case-breadcrumb reading-surface" aria-label={t("case.breadcrumb")}>
          <InternalLink href={meta.path}>{meta.label}</InternalLink>
          <span aria-hidden="true">/</span>
          <InternalLink href="/projects/rendering-studies">{hubTitle}</InternalLink>
          <span aria-hidden="true">/</span>
          <span>{project.title}</span>
        </nav>
        <div className="case-heading reading-surface">
          <span className="section-index">{t("rendering.title").toUpperCase()} / {project.year}</span>
          <h1>{project.title}</h1>
        </div>
        <span className="case-number" aria-hidden="true">{project.index}</span>
        <p className="case-intro reading-surface">{project.description}</p>
        <div className="case-facts reading-surface">
          <ul className="tag-list" aria-label={project.title + " " + t("case.technologies")}>
            {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        </div>
        <p className="case-summary reading-surface">{project.details}</p>
        {project.chapters && <CaseContents entries={project.chapters} />}
      </header>
      <div className="case-layout">
        <div className="case-section">
          <div className="case-media"><RenderingVideo clip={project.cover} videoRef={heroRef} /></div>
        </div>
        {project.versions && <RenderingVersions versions={project.versions} />}
        {project.notes && <RenderingNotes notes={project.notes} />}
        {project.chapters?.map((chapter, index) => <RenderingChapterSection key={chapter.id} chapter={chapter} index={index} />)}
      </div>
      <nav className="case-navigation" aria-label={t("case.navigation")}>
        <div className="case-navigation-heading"><span>{t("case.continue")}</span><span>{meta.label.toUpperCase()}</span></div>
        <div className="case-navigation-links">
          <InternalLink href="/projects/rendering-studies"><span className="case-navigation-card"><small>{t("rendering.title").toUpperCase()}</small><strong>{t("rendering.back")}</strong><i aria-hidden="true">↗</i></span></InternalLink>
          <BackLink category="technical" projectId="rendering-studies"><span className="case-navigation-card"><small>{t("case.returnArchive")}</small><strong>{t("case.backTo", { category: meta.label })}</strong><i aria-hidden="true">↗</i></span></BackLink>
        </div>
      </nav>
    </>
  );
}

export function RenderingStudyDetail({ projectId }: { projectId: string }) {
  const study = getRenderingProject(projectId);
  const hub = getProjectBySlug("rendering-studies");
  if (!study || !hub)
    throw new Error(`Rendering study "${projectId}" or the rendering-studies hub project is missing.`);
  return <PortfolioShell page="technical"><RenderingStudyContent study={study} hub={hub} /></PortfolioShell>;
}
