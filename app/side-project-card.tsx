"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { assetPath } from "./portfolio-links";
import { useI18n } from "./i18n";
import type { SideProject, SideProjectMedia } from "./other-projects-data";

// Shared by Other → Other Projects and the one-off experiments under Rendering Studies, which have no category.
type ShowcaseProject = Omit<SideProject, "category"> & { category?: SideProject["category"] };

// Drag anywhere on the image (or use the arrow keys on the hidden range input) to move the divider; `before` shows left of it.
function CompareMedia({ media }: { media: Extract<SideProjectMedia, { kind: "compare" }> }) {
  const { t } = useI18n();
  const [split, setSplit] = useState(50);

  function moveTo(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setSplit(Math.min(100, Math.max(0, (event.clientX - box.left) / box.width * 100)));
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    // A touch may still turn into a vertical scroll, so only the mouse jumps the divider on press.
    if (event.pointerType === "mouse")
      moveTo(event);
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      moveTo(event);
  }

  return (
    <div className="compare-media" style={{ "--split": `${split}%` } as CSSProperties} onPointerDown={startDrag} onPointerMove={drag}>
      <img src={assetPath(media.src)} alt={media.alt} width={1537} height={804} loading="lazy" decoding="async" draggable={false} />
      <img className="compare-before" src={assetPath(media.before)} alt="" width={1537} height={804} loading="lazy" decoding="async" draggable={false} />
      <span className="compare-divider" aria-hidden="true"><span>↔</span></span>
      <input type="range" min={0} max={100} value={Math.round(split)} onChange={(event) => setSplit(Number(event.target.value))} aria-label={t("sideProjects.compare", { label: media.label })} />
    </div>
  );
}

function ImageMedia({ media }: { media: SideProjectMedia }) {
  const { t } = useI18n();
  return <a href={assetPath(media.src)} target="_blank" rel="noreferrer" aria-label={t("sideProjects.openImage", { label: media.label })}><img src={assetPath(media.src)} alt={media.alt} width={1537} height={804} loading="lazy" decoding="async" /></a>;
}

export function SideProjectCard({ project }: { project: ShowcaseProject }) {
  const { t } = useI18n();
  const cardRef = useRef<HTMLElement>(null);
  const [activeMedia, setActiveMedia] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const media = project.media[activeMedia];

  useEffect(() => {
    const card = cardRef.current;
    if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting))
        return;
      card.dataset.entered = "true";
      observer.disconnect();
    }, { threshold: 0.12 });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <article className="side-project-card" ref={cardRef} aria-labelledby={project.id + "-title"}>
      <div className="side-project-media" id={project.id + "-media"}>
        {media.kind === "video" ? <video key={media.src} src={assetPath(media.src)} poster={media.poster ? assetPath(media.poster) : undefined} controls playsInline preload="none" aria-label={media.alt} onError={() => setVideoError(true)}><track kind="captions" /><a href={assetPath(media.src)}>{t("sideProjects.openVideo")}</a></video> : media.kind === "compare" ? <CompareMedia key={media.src} media={media} /> : <ImageMedia media={media} />}
      </div>
      <div className="side-project-media-controls" role="group" aria-label={t("sideProjects.media", { title: project.title })}>
        {project.media.map((item, index) => <button key={item.src} type="button" aria-pressed={activeMedia === index} aria-controls={project.id + "-media"} onClick={() => { setActiveMedia(index); setVideoError(false); }}><span aria-hidden="true">{item.kind === "video" ? "▷" : String(index + 1).padStart(2, "0")}</span>{item.label}</button>)}
      </div>
      {videoError && <p className="side-project-video-error" role="alert">{t("sideProjects.videoError")} <a href={assetPath(media.src)} target="_blank" rel="noreferrer">{t("sideProjects.openVideo")} ↗</a></p>}
      <div className="side-project-copy reading-surface">
        <span className="side-project-category">{[...(project.category ? [t(`sideProjects.category.${project.category}`)] : []), ...project.tags].join(" / ")}</span>
        <h3 id={project.id + "-title"}>{project.title}</h3>
        <p>{project.description}</p>
      </div>
    </article>
  );
}
