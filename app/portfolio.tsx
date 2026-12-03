"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { assetPath, InternalLink } from "./portfolio-links";
import { MarginContours } from "./presentation-extras";
import { getBoardItems, getTabProjects, projects, tabs, type BoardItem, type DiagramId, type PageId, type Project, type TabId } from "./portfolio-data";
import { renderingProjects, type RenderingProject } from "./rendering-projects-data";
import { useI18n } from "./i18n";

export type { PageId } from "./portfolio-data";
export type ShellPage = PageId | "other";

const originStorageKey = "portfolio-origin";
const resumeHref = assetPath("/resume/Ziang-Zhou-Resume.pdf");

export function rememberProjectOrigin(event: MouseEvent<HTMLAnchorElement>, projectId: string) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  try {
    sessionStorage.setItem(originStorageKey, JSON.stringify({ path: window.location.pathname, scrollY: window.scrollY, projectCardId: "project-" + projectId }));
  } catch {
    return;
  }
}

function useRestoreOrigin() {
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(originStorageKey);
      if (!raw)
        return;
      const origin = JSON.parse(raw) as { path?: string; scrollY?: number; projectCardId?: string };
      if (typeof origin.path !== "string" || normalizePortfolioPath(origin.path) !== normalizePortfolioPath(window.location.pathname))
        return;
      if (!origin.projectCardId || window.location.hash !== "#" + origin.projectCardId) {
        sessionStorage.removeItem(originStorageKey);
        return;
      }
      sessionStorage.removeItem(originStorageKey);
      if (typeof origin.scrollY !== "number")
        return;
      window.scrollTo({ top: origin.scrollY, behavior: "auto" });
      window.requestAnimationFrame(() => {
        if (!origin.projectCardId)
          return;
        const card = document.getElementById(origin.projectCardId);
        if (!(card instanceof HTMLElement))
          return;
        card.focus({ preventScroll: true });
      });
    } catch {
      return;
    }
  }, []);
}

function normalizePortfolioPath(path: string) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const withoutBase = basePath && path.startsWith(basePath) ? path.slice(basePath.length) : path;
  return withoutBase.replace(/\/+$/g, "") || "/";
}

function isPortfolioPath(path: string) {
  const normalizedPath = normalizePortfolioPath(path);
  return normalizedPath === "/" || tabs.some((tab) => normalizePortfolioPath(tab.path) === normalizedPath);
}

export function categoryMeta(category: TabId) {
  return tabs.find((tab) => tab.id === category) ?? tabs[0];
}

function categoryPath(category: TabId) {
  return categoryMeta(category).path;
}

export function BackLink({ category, projectId, className, compact = false, children }: { category: TabId; projectId: string; className?: string; compact?: boolean; children: ReactNode }) {
  const { localizeTab, t } = useI18n();
  const defaultHref = categoryPath(category) + "#project-" + projectId;
  const [href, setHref] = useState(defaultHref);
  const [originPath, setOriginPath] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(originStorageKey);
      if (!raw)
        return;
      const origin = JSON.parse(raw) as { path?: string; projectCardId?: string };
      if (!origin.path || !isPortfolioPath(origin.path) || origin.projectCardId !== "project-" + projectId)
        return;
      const normalizedOriginPath = normalizePortfolioPath(origin.path);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOriginPath(normalizedOriginPath);
      setHref(normalizedOriginPath + "#" + origin.projectCardId);
    } catch {
      return;
    }
  }, [projectId]);

  if (!compact && originPath === "/")
    return <InternalLink className={className} href={href}><span className="case-navigation-card"><small>{t("case.returnSelected")}</small><strong>{t("case.backSelected")}</strong><i aria-hidden="true">↗</i></span></InternalLink>;
  // A project listed in several tabs returns to the tab it was opened from, so the card names that tab.
  const originTab = tabs.find((tab) => tab.id !== category && normalizePortfolioPath(tab.path) === originPath);
  if (!compact && originTab)
    return <InternalLink className={className} href={href}><span className="case-navigation-card"><small>{t("case.returnArchive")}</small><strong>{t("case.backTo", { category: localizeTab(originTab).label })}</strong><i aria-hidden="true">↗</i></span></InternalLink>;
  return <InternalLink className={className} href={href}>{children}</InternalLink>;
}

function ProjectVisual({ project }: { project: Project }) {
  const { content } = useI18n();
  if (project.gallery) {
    return (
      <div className="media-grid">
        {project.gallery.map((image, index) => (
          <Image key={image.src} src={assetPath(image.src)} alt={image.alt} width={1200} height={720} sizes="(max-width: 760px) 100vw, 55vw" className={index === 0 ? "media-lead" : ""} unoptimized />
        ))}
      </div>
    );
  }

  if (project.image) {
    return (
      <figure className="project-image">
        <Image src={assetPath(project.image)} alt={project.imageAlt ?? ""} width={1200} height={720} sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
        <figcaption><span>{content("visual.fieldCapture")}</span><span>{project.index} / {project.year}</span></figcaption>
      </figure>
    );
  }

  if (project.visual === "workflow") {
    return (
      <div className="system-visual workflow-visual" aria-label={content("visual.workflow.aria")}>
        <span className="visual-label">{content("visual.workflow.label")}</span>
        <div className="system-node node-a">{content("visual.workflow.designDocs")}</div>
        <div className="system-node node-b">{content("visual.workflow.draftChange")}</div>
        <div className="system-node node-c">{content("visual.workflow.review")}</div>
        <div className="system-node node-d">{content("visual.workflow.implementation")}</div>
        <div className="system-core"><span>SPEC</span></div>
      </div>
    );
  }

  if (project.visual === "interaction") {
    return (
      <div className="system-visual interaction-visual" aria-label={content("visual.interaction.aria")}>
        <span className="visual-label">{content("visual.interaction.label")}</span>
        <div className="input-stream"><i /><i /><i /><i /><i /></div>
        <div className="interaction-core"><span>I</span><small>{content("visual.interaction.dispatch")}</small></div>
        <div className="output-tags"><span>{content("diagram.interactionRouting.focus")}</span><span>{content("diagram.interactionRouting.click")}</span><span>{content("diagram.interactionRouting.drag")}</span></div>
      </div>
    );
  }

  if (project.visual === "editor") {
    return (
      <div className="system-visual editor-visual" aria-label={content("visual.editor.aria")}>
        <span className="visual-label">{content("visual.editor.label")}</span>
        <div className="fake-toolbar"><i /><i /><i /><i /></div>
        <div className="fake-tree"><span /><span /><span /><span /><span /></div>
        <div className="fake-panel"><b>{content("visual.editor.inspect")}</b><i /><i /><i /></div>
      </div>
    );
  }

  if (project.visual === "prototype") {
    return (
      <div className="system-visual prototype-visual" aria-label={content("visual.prototype.aria")}>
        <span className="visual-label">{content("visual.prototype.label")}</span>
        <div className="motion-line" />
        <div className="motion-point p1">A</div><div className="motion-point p2">B</div><div className="motion-point p3">C</div>
      </div>
    );
  }

  return <div className="system-visual quiet-visual"><span className="visual-label">{content("visual.archive")} / {project.year}</span><strong>{project.index}</strong></div>;
}

// Camel-case identifiers such as BeforeExecution wrap between their words instead of mid-word in narrow nodes.
function breakableIdentifier(label: string) {
  return label.replace(/([a-z])([A-Z])/g, "$1\n$2").split("\n").flatMap((part, index) => index ? [<wbr key={index} />, part] : [part]);
}

function FlowDiagram({ id }: { id: DiagramId }) {
  const { content } = useI18n();
  if (id === "workflow-bridge") {
    return (
      <div className="flow-diagram workflow-bridge" aria-label={content("diagram.workflowBridge.aria")}>
        <span className="flow-kicker">{content("diagram.workflowBridge.label")}</span>
        <div className="workflow-bridge-source"><small>{content("diagram.workflowBridge.intent")}</small><b>{content("diagram.workflowBridge.designDocuments")}</b></div>
        <i>→</i><div className="workflow-bridge-core"><small>{content("diagram.workflowBridge.reviewedContract")}</small><strong>OpenSpec</strong><span>{content("diagram.shared.workbench")}</span></div><i>→</i>
        <div className="workflow-bridge-source"><small>{content("diagram.workflowBridge.evidence")}</small><b>{content("diagram.workflowBridge.gameProject")}</b></div>
        <p>{content("diagram.workflowBridge.description")}</p>
      </div>
    );
  }

  if (id === "workflow-overview") {
    return (
      <div className="flow-diagram flow-overview" aria-label={content("diagram.workflowOverview.aria")}>
        <span className="flow-kicker">{content("diagram.workflowOverview.label")}</span>
        <span className="flow-workbench">{content("diagram.shared.workbench")}</span>
        <div className="flow-overview-steps"><b>{content("diagram.workflowOverview.designDocuments")}</b><b>{content("diagram.workflowOverview.draftModules")}</b><b>{content("diagram.workflowOverview.reviewApprove")}</b><b>{content("diagram.workflowOverview.implementVerify")}</b><b>{content("diagram.workflowOverview.syncArchive")}</b></div>
        <div className="flow-context-rail"><span>{content("diagram.shared.projectSkills")}</span><span>OpenSpec</span><span>{content("diagram.workflowOverview.codeEvidence")}</span></div>
      </div>
    );
  }

  if (id === "editor-overview") {
    return (
      <div className="flow-diagram editor-overview" aria-label={content("diagram.editorOverview.aria")}>
        <span className="flow-kicker">{content("diagram.editorOverview.label")}</span>
        <div className="editor-overview-columns"><section><small>{content("diagram.editorOverview.contributions")}</small><strong>{content("diagram.editorOverview.favorites")}</strong><span>{content("diagram.editorOverview.inspectorWorkflows")}</span></section><section><small>{content("diagram.editorOverview.sceneTools")}</small><strong>{content("diagram.editorOverview.independentPackage")}</strong><span>{content("diagram.editorOverview.features")}</span></section></div>
      </div>
    );
  }

  if (id === "editor-navigation") {
    return (
      <div className="flow-diagram editor-navigation" aria-label={content("diagram.editorNavigation.aria")}>
        <span className="flow-kicker">{content("diagram.editorNavigation.label")}</span>
        <div className="editor-nav-context"><b>{content("diagram.editorNavigation.projectOverlay")}</b><b>{content("diagram.editorNavigation.favoritesWindow")}</b></div>
        <div className="editor-nav-panel"><span>{content("diagram.editorNavigation.sharedPanel")}</span><div><i>{content("diagram.editorNavigation.pageTabs")}</i><i>{content("diagram.editorNavigation.gridList")}</i><i>{content("diagram.editorNavigation.navigation")}</i></div></div>
        <p>{content("diagram.editorNavigation.summary")}</p>
      </div>
    );
  }

  if (id === "editor-scene") {
    return (
      <div className="flow-diagram editor-scene" aria-label={content("diagram.editorScene.aria")}>
        <span className="flow-kicker">{content("diagram.editorScene.label")}</span>
        <div className="editor-scene-grid"><section><b>{content("diagram.editorScene.camera")}</b><small>{content("diagram.editorScene.cameraDescription")}</small></section><section><b>{content("diagram.editorScene.rotationRoot")}</b><small>{content("diagram.editorScene.rotationDescription")}</small></section><section><b>{content("diagram.editorScene.savedExpansion")}</b><small>{content("diagram.editorScene.expansionDescription")}</small></section></div>
      </div>
    );
  }

  if (id === "vault-map") {
    return (
      <div className="flow-diagram vault-map" aria-label={content("diagram.vaultMap.aria")}>
        <span className="flow-kicker">{content("diagram.vaultMap.label")}</span>
        <div className="vault-map-groups"><section><small>01</small><b>{content("diagram.vaultMap.principles")}</b><span>{content("diagram.vaultMap.principlesDescription")}</span></section><section><small>02</small><b>{content("diagram.vaultMap.phases")}</b><span>{content("diagram.vaultMap.phasesDescription")}</span></section><section><small>03</small><b>{content("diagram.vaultMap.sharedRules")}</b><span>{content("diagram.vaultMap.sharedRulesDescription")}</span></section></div>
      </div>
    );
  }

  if (id === "vault-loop") {
    return (
      <div className="flow-diagram vault-loop" aria-label={content("diagram.vaultLoop.aria")}>
        <span className="flow-kicker">{content("diagram.vaultLoop.label")}</span>
        <div className="vault-loop-steps"><section><b>{content("diagram.vaultLoop.hunt")}</b><small>{content("diagram.vaultLoop.huntDescription")}</small></section><i>→</i><section><b>{content("diagram.vaultLoop.showdown")}</b><small>{content("diagram.vaultLoop.showdownDescription")}</small></section><i>→</i><section><b>{content("diagram.vaultLoop.settlement")}</b><small>{content("diagram.vaultLoop.settlementDescription")}</small></section><i>→</i><section><b>{content("diagram.vaultLoop.preparation")}</b><small>{content("diagram.vaultLoop.preparationDescription")}</small></section></div>
      </div>
    );
  }

  if (id === "locomotion-search") {
    return (
      <div className="flow-diagram locomotion-search" aria-label={content("diagram.locomotionSearch.aria")}>
        <span className="flow-kicker">{content("diagram.locomotionSearch.label")}</span>
        <div className="locomotion-search-flow"><b>{content("diagram.locomotionSearch.preferred")}</b><i>→</i><b>{content("diagram.locomotionSearch.sphereCast")}</b><i>→</i><b>{content("diagram.locomotionSearch.rayCheck")}</b></div>
        <div className="locomotion-search-branch"><span>{content("diagram.locomotionSearch.valid")}</span><strong>{content("diagram.locomotionSearch.plantFoot")}</strong><span>{content("diagram.locomotionSearch.blocked")}</span><strong>{content("diagram.locomotionSearch.rotateOrStop")}</strong></div>
      </div>
    );
  }

  if (id === "locomotion-gait") {
    return (
      <div className="flow-diagram locomotion-gait" aria-label={content("diagram.locomotionGait.aria")}>
        <span className="flow-kicker">{content("diagram.locomotionGait.label")}</span>
        <div className="gait-phases"><b><small>0°</small>{content("diagram.locomotionGait.legA")}</b><b><small>90°</small>{content("diagram.locomotionGait.legB")}</b><b><small>180°</small>{content("diagram.locomotionGait.legC")}</b><b><small>270°</small>{content("diagram.locomotionGait.legD")}</b></div>
        <div className="gait-body"><span>{content("diagram.locomotionGait.supportAverage")}</span><i>+</i><span>{content("diagram.locomotionGait.predictedTarget")}</span><i>→</i><strong>{content("diagram.locomotionGait.bodyPose")}</strong></div>
      </div>
    );
  }

  if (id === "editor-inspector") {
    return (
      <div className="flow-diagram editor-inspector" aria-label={content("diagram.editorInspector.aria")}>
        <span className="flow-kicker">{content("diagram.editorInspector.label")}</span>
        <div className="editor-inspector-source"><b>{content("diagram.editorInspector.hierarchy")}</b><span>{content("diagram.editorInspector.manyComponents")}</span></div><i>→</i>
        <div className="editor-inspector-core"><strong>{content("diagram.editorInspector.groupByType")}</strong><span>{content("diagram.editorInspector.filter")}</span></div><i>→</i>
        <div className="editor-inspector-actions"><b>{content("diagram.editorInspector.isolate")}</b><b>{content("diagram.editorInspector.batchToggle")}</b><b>{content("diagram.editorInspector.selectRemove")}</b></div>
      </div>
    );
  }

  if (id === "vault-structure") {
    return (
      <div className="flow-diagram vault-structure" aria-label={content("diagram.vaultStructure.aria")}>
        <span className="flow-kicker">{content("diagram.vaultStructure.label")}</span>
        <div className="vault-structure-grid"><b>{content("diagram.vaultStructure.inspirations")}</b><b>{content("diagram.vaultStructure.art")}</b><b>{content("diagram.vaultStructure.examples")}</b><b>{content("diagram.vaultStructure.documents")}</b><b>{content("diagram.vaultStructure.glossary")}</b><b>{content("diagram.vaultStructure.other")}</b></div>
        <p>{content("diagram.vaultStructure.description")}</p>
      </div>
    );
  }

  if (id === "vault-ai-flow") {
    return (
      <div className="flow-diagram vault-ai-flow" aria-label={content("diagram.vaultAiFlow.aria")}>
        <span className="flow-kicker">{content("diagram.vaultAiFlow.label")}</span>
        <div className="flow-chain"><b>{content("diagram.vaultAiFlow.idea")}</b><i>→</i><b>{content("diagram.vaultAiFlow.review")}</b><i>→</i><b>{content("diagram.vaultAiFlow.route")}</b><i>→</i><b>{content("diagram.vaultAiFlow.connect")}</b></div>
        <p>{content("diagram.vaultAiFlow.description")}</p>
      </div>
    );
  }

  if (id === "action-chain-overview") {
    return (
      <div className="flow-diagram action-chain-overview" aria-label={content("diagram.actionChainOverview.aria")}>
        <span className="flow-kicker">{content("diagram.actionChainOverview.label")}</span>
        <div className="action-root-flow"><b>{content("diagram.actionChainOverview.external")}</b><i>→</i><b>{content("diagram.actionChainOverview.rootQueue")}</b><i>→</i><strong>{content("diagram.actionChainOverview.currentChain")}</strong></div>
        <div className="action-phase-flow"><span>{breakableIdentifier(content("diagram.actionChainOverview.before"))}</span><i>→</i><span>{content("diagram.actionChainOverview.execute")}</span><i>→</i><span>{breakableIdentifier(content("diagram.actionChainOverview.after"))}</span><i>↺</i></div>
        <p>{content("diagram.actionChainOverview.description")}</p>
      </div>
    );
  }

  if (id === "action-chain-lifecycle") {
    return (
      <div className="flow-diagram action-chain-lifecycle" aria-label={content("diagram.actionChainLifecycle.aria")}>
        <span className="flow-kicker">{content("diagram.actionChainLifecycle.label")}</span>
        <div className="action-lifecycle-track"><b>{content("diagram.actionChainLifecycle.before")}</b><i>→</i><b>{content("diagram.actionChainLifecycle.execute")}</b><i>→</i><b>{content("diagram.actionChainLifecycle.outcome")}</b><i>→</i><b>{content("diagram.actionChainLifecycle.after")}</b></div>
        <div className="action-lifecycle-branch"><span>{content("diagram.actionChainLifecycle.prevented")}</span><i>↘</i><strong>Prevented</strong><i>↗</i><span>{content("diagram.actionChainLifecycle.afterStillRuns")}</span></div>
      </div>
    );
  }

  if (id === "action-chain-composite") {
    return (
      <div className="flow-diagram action-chain-composite" aria-label={content("diagram.actionChainComposite.aria")}>
        <span className="flow-kicker">{content("diagram.actionChainComposite.label")}</span>
        <div className="composite-tree"><strong>AttackAction</strong><i>↓</i><b>CheckAction</b><i>↓</i><b>DamageAction</b></div>
        <div className="composite-queue"><small>{content("diagram.actionChainComposite.workDeque")}</small><div><span>Check.Before</span><span>Attack.Continuation</span></div><div><span>Damage.Before</span><span>Attack.Continuation</span></div><div><span>Attack.Resolve</span></div></div>
        <p>{content("diagram.actionChainComposite.description")}</p>
      </div>
    );
  }

  if (id === "action-chain-reactors") {
    return (
      <div className="flow-diagram action-chain-reactors" aria-label={content("diagram.actionChainReactors.aria")}>
        <span className="flow-kicker">{content("diagram.actionChainReactors.label")}</span>
        <div className="reactor-scopes"><b>{content("diagram.actionChainReactors.global")}</b><b>{content("diagram.actionChainReactors.entity")}</b><b>{content("diagram.actionChainReactors.chain")}</b><b>{content("diagram.actionChainReactors.subtree")}</b><b>{content("diagram.actionChainReactors.descendant")}</b><b>{content("diagram.actionChainReactors.local")}</b></div>
        <i>→</i><div className="reactor-collect"><strong>{content("diagram.actionChainReactors.collect")}</strong><span>{content("diagram.actionChainReactors.timingType")}</span><span>Matches</span><span>ReactionGate</span></div><i>→</i>
        <div className="reactor-results"><b>{content("diagram.actionChainReactors.modify")}</b><b>{content("diagram.actionChainReactors.prevent")}</b><b>{content("diagram.actionChainReactors.inject")}</b></div>
      </div>
    );
  }

  if (id === "action-chain-insertion") {
    return (
      <div className="flow-diagram action-chain-insertion" aria-label={content("diagram.actionChainInsertion.aria")}>
        <span className="flow-kicker">{content("diagram.actionChainInsertion.label")}</span>
        <div className="action-insertion-caption"><span>{content("diagram.actionChainInsertion.head")}</span><span>{content("diagram.actionChainInsertion.tail")}</span></div>
        <div className="action-insertion-queue"><strong>{content("diagram.actionChainInsertion.immediate")}</strong><b>{content("diagram.actionChainInsertion.continuation")}</b><b>{content("diagram.actionChainInsertion.existing")}</b><strong>{content("diagram.actionChainInsertion.bottom")}</strong></div>
        <p>{content("diagram.actionChainInsertion.description")}</p>
      </div>
    );
  }

  if (id === "workflow-lifecycle") {
    return (
      <div className="flow-diagram flow-lifecycle" aria-label={content("diagram.workflowLifecycle.aria")}>
        <span className="flow-kicker">{content("diagram.workflowLifecycle.label")}</span>
        <div className="flow-chain"><b>{content("visual.workflow.designDocs")}</b><i>→</i><b>{content("visual.workflow.draftChange")}</b><i>→</i><b>{content("visual.workflow.review")}</b><i>→</i><b>{content("diagram.workflowLifecycle.approve")}</b><i>→</i><b>{content("diagram.workflowLifecycle.apply")}</b><i>→</i><b>{content("diagram.workflowLifecycle.syncArchive")}</b></div>
        <p>{content("diagram.workflowLifecycle.description")}</p>
      </div>
    );
  }

  if (id === "workflow-governance") {
    return (
      <div className="flow-diagram workflow-governance" aria-label={content("diagram.workflowGovernance.aria")}>
        <span className="flow-kicker">{content("diagram.workflowGovernance.label")}</span>
        <div className="governance-main"><b>{content("diagram.workflowGovernance.draft")}</b><i>→</i><b>{content("diagram.workflowGovernance.approve")}</b><i>→</i><b>{content("diagram.workflowGovernance.change")}</b><i>→</i><b>{content("diagram.workflowGovernance.apply")}</b><i>→</i><b>{content("diagram.workflowGovernance.sync")}</b><i>→</i><b>{content("diagram.workflowGovernance.archive")}</b></div>
        <div className="governance-rails"><span>{content("diagram.workflowGovernance.codeEvidence")}</span><span>{content("diagram.workflowGovernance.specContract")}</span></div>
        <p>{content("diagram.workflowGovernance.description")}</p>
      </div>
    );
  }

  if (id === "workflow-knowledge") {
    return (
      <div className="flow-diagram flow-network" aria-label={content("diagram.workflowKnowledge.aria")}>
        <span className="flow-kicker">{content("diagram.workflowKnowledge.label")}</span>
        <div className="flow-inputs"><b>OpenSpec</b><b>{content("diagram.shared.projectSkills")}</b><b>{content("diagram.workflowKnowledge.codeIndex")}</b></div>
        <i className="flow-line" />
        <div className="flow-hub"><span>{content("diagram.workflowKnowledge.oneSource")}</span><strong>{content("diagram.shared.workbench")}</strong></div>
        <i className="flow-line" />
        <div className="flow-outputs"><b>Codex</b><b>Claude</b><b>{content("diagram.workflowKnowledge.cursorTools")}</b></div>
      </div>
    );
  }

  if (id === "interaction-routing") {
    return (
      <div className="flow-diagram flow-routing" aria-label={content("diagram.interactionRouting.aria")}>
        <span className="flow-kicker">{content("diagram.interactionRouting.label")}</span>
        <div className="route-sources"><b>{content("diagram.interactionRouting.physicsRaycast")}<small>{content("diagram.interactionRouting.object3d")}</small></b><b>EventSystem<small>UGUI</small></b></div>
        <i>↓</i><div className="route-target">InteractableObject</div><i>↓</i><div className="route-dispatch">InteractionSystem / {content("diagram.interactionRouting.dispatch")}</div>
        <div className="route-results"><b>{content("diagram.interactionRouting.focus")}</b><b>{content("diagram.interactionRouting.click")}</b><b>{content("diagram.interactionRouting.drag")}</b></div>
      </div>
    );
  }

  if (id === "interaction-state") {
    return (
      <div className="flow-diagram interaction-state" aria-label={content("diagram.interactionState.aria")}>
        <span className="flow-kicker">{content("diagram.interactionState.label")}</span>
        <div className="interaction-state-main"><b>{content("diagram.interactionState.hover")}</b><i>→</i><b>{content("diagram.interactionState.pressed")}</b><i>→</i><strong>{content("diagram.interactionState.captured")}</strong></div>
        <div className="interaction-state-branches"><span>{content("diagram.interactionState.underThreshold")}</span><b>{content("diagram.interactionState.click")}</b><span>{content("diagram.interactionState.overThreshold")}</span><b>{content("diagram.interactionState.dragDrop")}</b><span>{content("diagram.interactionState.interrupted")}</span><b>{content("diagram.interactionState.cancel")}</b></div>
      </div>
    );
  }

  if (id === "interaction-context") {
    return (
      <div className="flow-diagram interaction-context" aria-label={content("diagram.interactionContext.aria")}>
        <span className="flow-kicker">{content("diagram.interactionContext.label")}</span>
        <div className="interaction-context-object"><strong>InteractableObject</strong><span>{content("diagram.interactionContext.hoverBehaviour")}</span><span>{content("diagram.interactionContext.clickBehaviour")}</span><span>{content("diagram.interactionContext.dragBehaviour")}</span></div><i>→</i>
        <div className="interaction-context-payload"><strong>InteractionContext</strong><span>{content("diagram.interactionContext.hit")}</span><span>{content("diagram.interactionContext.source")}</span><span>{content("diagram.interactionContext.target")}</span></div><i>→</i>
        <div className="interaction-context-target"><strong>{content("diagram.interactionContext.dropTarget")}</strong><span>{content("diagram.interactionContext.query")}</span></div>
      </div>
    );
  }

  return null;
}

function ArticleIndexCover({ articles }: { articles: NonNullable<Project["articles"]> }) {
  const { t } = useI18n();
  const draftCount = articles.filter((article) => article.status === "draft").length;
  const completedCount = articles.length - draftCount;
  return <div className="article-index-cover" aria-label={t("cover.essayLabel")}><div className="article-index-heading"><span>{t("cover.essay")}</span><strong>{t("cover.entries", { count: String(articles.length).padStart(2, "0") })}</strong></div><p>{t("cover.progress", { complete: completedCount, draft: draftCount })}</p><ol>{articles.map((article, index) => <li key={article.id}><span>{String(index + 1).padStart(2, "0")}</span><strong>{article.title}</strong>{article.status === "draft" && <small>{t("case.draft")}</small>}</li>)}</ol><footer>{t("cover.readCompare")}</footer></div>;
}

function DesignNotebookCover() {
  const { t } = useI18n();
  return <div className="design-notebook-cover" aria-label={t("cover.notebookLabel")}><div className="design-notebook-heading"><span>{t("cover.notebook")}</span><svg viewBox="0 0 72 48" aria-hidden="true" focusable="false"><rect x="8" y="8" width="44" height="32" /><path d="M16 16h28M16 24h20M16 32h28M52 16h12v16H52" /></svg></div><div className="design-notebook-rows"><div><b>{t("cover.observe")}</b><span>{t("cover.observeText")}</span></div><div><b>{t("cover.explain")}</b><span>{t("cover.explainText")}</span></div><div><b>{t("cover.reuse")}</b><span>{t("cover.reuseText")}</span></div></div><footer>{t("cover.evolving")}</footer></div>;
}

function ProjectCover({ project }: { project: Project }) {
  if (project.articles?.length)
    return <ArticleIndexCover articles={project.articles} />;
  if (project.id === "design-vault")
    return <DesignNotebookCover />;
  const coverDiagram = coverDiagramByProject[project.id];
  if (coverDiagram)
    return <FlowDiagram id={coverDiagram} />;
  const image = project.gallery?.[0];
  if (image)
    return <Image src={assetPath(image.src)} alt={image.alt} width={1200} height={720} sizes="(max-width: 760px) 100vw, 50vw" unoptimized />;
  if (project.image)
    return <Image src={assetPath(project.image)} alt={project.imageAlt ?? ""} width={1200} height={720} sizes="(max-width: 760px) 100vw, 50vw" unoptimized />;
  return <ProjectVisual project={project} />;
}

const coverDiagramByProject: Partial<Record<string, DiagramId>> = {
  zworkflow: "workflow-overview",
  "action-chain-weaver": "action-chain-overview",
  interaction: "interaction-routing",
  "editor-tools": "editor-overview",
  "tactics-design": "vault-map",
};

function FeatureCard({ project, index }: { project: Project; index: string }) {
  const { t } = useI18n();
  const visual = project.image ? <Image className="feature-cover" src={assetPath(project.image)} alt={project.imageAlt ?? ""} width={project.imageWidth} height={project.imageHeight} sizes="(max-width: 600px) 100vw, (max-width: 960px) 50vw, 33vw" unoptimized /> : <ProjectCover project={project} />;
  return <InternalLink id={"project-" + project.id} className="featured-card" href={"/projects/" + project.id} onClick={(event) => rememberProjectOrigin(event, project.id)}><div className="feature-media">{visual}</div><div className="feature-copy reading-surface"><div className="feature-title-row"><span className="feature-number">{index}</span><h3>{project.title}</h3></div><div className="feature-meta"><span>{project.year}</span></div><p className="feature-description">{project.description}</p><span className="feature-link details-action"><span>{t("common.viewDetails")}</span><span aria-hidden="true">↗</span></span></div></InternalLink>;
}

function ArchiveDecoration({ page }: { page: TabId }) {
  if (page === "technical")
    return <svg className="archive-decoration archive-decoration-technical" viewBox="0 0 420 260" aria-hidden="true" focusable="false"><path pathLength="1" d="M16 224V154h92V82h98V34h190" /><path pathLength="1" d="M108 154h72v54h102V112h114" /><path pathLength="1" d="M206 82v76h94" /><circle cx="16" cy="224" r="4" /><circle cx="108" cy="154" r="4" /><circle cx="206" cy="82" r="4" /><circle cx="306" cy="112" r="4" /><circle cx="396" cy="34" r="4" /></svg>;
  if (page === "design")
    return <svg className="archive-decoration archive-decoration-design" viewBox="0 0 420 260" aria-hidden="true" focusable="false"><path pathLength="1" d="M94 34h172l46 46v148H94z" /><path pathLength="1" d="M266 34v46h46" /><path pathLength="1" d="M58 70h172l46 46v110H58z" /><path pathLength="1" d="M230 70v46h46" /><path pathLength="1" d="M34 40v18m-9-9h18M374 190v18m-9-9h18M342 46v14m-7-7h14" /></svg>;
  // Games: a Metroidvania room map (rooms, one sealed room, the route through them), after the Fractal Shelter structure diagram.
  return <svg className="archive-decoration archive-decoration-games" viewBox="0 0 420 260" aria-hidden="true" focusable="false"><path pathLength="1" d="M40 164h72v56H40zM40 100h72v56H40zM120 100h72v56h-72zM120 36h72v56h-72zM200 36h72v56h-72zM280 36h72v56h-72zM280 100h72v56h-72zM280 164h72v56h-72zM200 164h72v56h-72z" /><path pathLength="1" d="M200 100h72v56h-72zM228 120h16v16h-16z" /><path pathLength="1" d="M76 192V128h80V64h160v128h-80" /><circle cx="76" cy="192" r="4" /><circle cx="316" cy="128" r="3" /><circle cx="236" cy="192" r="4" /></svg>;
}

function Navigation({ page }: { page: ShellPage }) {
  const { locale, t, toggleLocale } = useI18n();
  const navTabs = [tabs.find((tab) => tab.id === "technical"), tabs.find((tab) => tab.id === "design"), tabs.find((tab) => tab.id === "games")].filter((tab): tab is (typeof tabs)[number] => Boolean(tab));
  return <header className="site-header"><InternalLink className="brand" href="/" aria-label={t("nav.homeLabel")}><span className="brand-label">LEON ZHOU</span><small>PORTFOLIO / 2026</small></InternalLink><div className="header-actions"><nav className="header-links" aria-label={t("nav.primaryLabel")}><InternalLink href="/" aria-current={page === "home" ? "page" : undefined}><span className="hover-shift-label">{t("nav.home")}</span></InternalLink>{navTabs.map((tab) => <InternalLink key={tab.id} href={tab.path} aria-current={page === tab.id ? "page" : undefined}><span className="hover-shift-label">{tab.id === "technical" ? t("nav.technical") : tab.id === "games" ? t("nav.games") : t("nav.design")}</span></InternalLink>)}<InternalLink href="/other" aria-current={page === "other" ? "page" : undefined}><span className="hover-shift-label">{t("nav.other")}</span></InternalLink></nav><button className="language-toggle" type="button" onClick={toggleLocale} aria-label={locale === "en" ? t("language.switchToChinese") : t("language.switchToEnglish")} title={locale === "en" ? t("language.switchToChinese") : t("language.switchToEnglish")}><span className={locale === "en" ? "is-active" : ""}>{t("language.short.en")}</span><i aria-hidden="true">/</i><span className={locale === "zh" ? "is-active" : ""}>{t("language.short.zh")}</span></button></div></header>;
}

function Footer() {
  const { t } = useI18n();
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText("leonzhouziang@gmail.com");
      setCopyStatus("copied");
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopyStatus("idle"), 1800);
    } catch {
      setCopyStatus("failed");
    }
  }

  const copyLabel = copyStatus === "copied" ? t("footer.copied") : copyStatus === "failed" ? t("footer.copyFailed") : t("footer.copy");
  return <footer className="site-footer"><div><span className="footer-kicker">{t("footer.kicker")}</span><h2>{t("footer.titleLine1")}<br />{t("footer.titleLine2")}</h2></div><div className="footer-links"><button className="footer-copy" type="button" onClick={copyEmail}><span className="hover-shift-label"><span>leonzhouziang@gmail.com</span><small aria-live="polite">{copyLabel}</small></span></button><a href="https://github.com/Hubr1zz" target="_blank" rel="noreferrer"><span className="hover-shift-label"><span>GitHub</span><span aria-hidden="true">↗</span></span></a><a href="https://leon-zhou.itch.io/" target="_blank" rel="noreferrer"><span className="hover-shift-label"><span>Itch.io</span><span aria-hidden="true">↗</span></span></a><a href={resumeHref} target="_blank" rel="noreferrer"><span className="hover-shift-label"><span>{t("footer.resume")}</span><span aria-hidden="true">↗</span></span></a></div><div className="footer-base"><span>LEON ZHOU / PORTFOLIO</span><span>{t("footer.signature")}</span></div></footer>;
}

// Display type carries a left side bearing (about 0.07em in Geist) that reads as an indent beside body copy at the same grid line.
// Each heading's first glyph is measured with canvas, the way Pretext measures text, and the heading is translated by that bearing so its ink sits on the line.
const opticalEdgeSelector = ".intro-title > span, .profile-section h2, .profile-name > span:first-child, .featured-section .section-heading h2, .archive-header h1, .archive-group-heading h2, .numbered-heading h2, .other-header h1, .case-heading h1, .case-section-heading > span, .case-section-heading h2, .site-footer h2";

function alignOpticalEdges() {
  const context = document.createElement("canvas").getContext("2d");
  if (!context)
    return;
  document.querySelectorAll<HTMLElement>(opticalEdgeSelector).forEach((element) => {
    const text = element.textContent?.trimStart();
    if (!text)
      return;
    const style = getComputedStyle(element);
    context.font = style.fontStyle + " " + style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    const bearing = context.measureText(text[0]).actualBoundingBoxLeft;
    element.style.translate = Math.abs(bearing) < parseFloat(style.fontSize) * .15 ? bearing + "px 0" : "";
  });
}

export function PortfolioShell({ page, children }: { page: ShellPage; children: ReactNode }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const mainContentRef = useRef<HTMLDivElement>(null);
  useRestoreOrigin();
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
      const root = mainContentRef.current;
      if (!root)
        return;
      root.getAnimations({ subtree: true }).forEach((animation) => {
        animation.cancel();
        animation.play();
      });
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);
  useEffect(() => {
    let active = true;
    const align = () => {
      if (active)
        alignOpticalEdges();
    };
    void document.fonts.ready.then(align);
    window.addEventListener("resize", align);
    return () => {
      active = false;
      window.removeEventListener("resize", align);
    };
  }, [pathname, locale]);
  return <main className={"site-shell page-" + page + " theme-amber"}><a className="skip-link" href="#main-content">{t("nav.skip")}</a><MarginContours /><Navigation page={page} /><div id="main-content" key={pathname} ref={mainContentRef}>{children}</div><Footer /></main>;
}

// A closing full stop becomes an amber square (a Swiss typographic accent); the character stays for screen readers.
function squareFullStop(text: string) {
  const last = text.at(-1);
  if (last !== "." && last !== "。")
    return text;
  return <>{text.slice(0, -1)}<b className="intro-full-stop">{last}</b></>;
}

function HomePage() {
  const { localizeProjects, localizeTabs, t } = useI18n();
  const localizedProjects = useMemo(() => localizeProjects(projects), [localizeProjects]);
  const localizedTabs = useMemo(() => localizeTabs(tabs), [localizeTabs]);
  const zworkflow = localizedProjects.technical[0];
  const actionChain = localizedProjects.technical[1];
  const tactics = localizedProjects.design[0];

  return (
    <>
      <section className="home-intro" id="top">
        <div className="intro-kicker reading-surface">
          <span>{t("home.role")}</span>
          <span>{t("home.location")}</span>
        </div>
        <h1 className="intro-title reading-surface">
          <span>{squareFullStop(t("home.title1"))}</span>
          <span>{squareFullStop(t("home.title2"))}</span>
        </h1>
        <div className="intro-bottom">
          <p className="intro-summary reading-surface">{t("home.summary")}</p>
          <div className="intro-actions reading-surface">
            <span className="intro-plane" aria-hidden="true"><i /><i /><i /></span>
            <a className="intro-action resume-action" href={resumeHref} target="_blank" rel="noreferrer"><span className="intro-action-label">{t("footer.resume")}</span><span className="intro-action-meta">PDF<i aria-hidden="true">↗</i></span></a>
            <a className="intro-action explore-action" href="#work"><span className="intro-action-label">{t("home.explore")}</span><span className="intro-action-meta"><i aria-hidden="true">↓</i></span></a>
          </div>
        </div>
      </section>
      <section className="profile-section">
        <div className="profile-title-group reading-surface">
          <div className="section-heading">
            <div>
              <h2>{t("home.about")}</h2>
              <p className="profile-name"><span>Leon</span>{" "}<span>Zhou</span></p>
              <p className="profile-lead">{t("home.lead")}</p>
            </div>
          </div>
        </div>
        <div className="profile-copy reading-surface">
          <p>{t("home.bio1")}</p>
          <p>{t("home.bio2")}</p>
          <p>{t("home.bio3")}</p>
          <p className="profile-goal">{t("home.goal")}</p>
        </div>
      </section>
      <section className="featured-section page-enter" id="work">
        <div className="section-heading reading-surface">
          <div className="selected-heading"><h2>{t("home.selected")}</h2></div>
          <p>{t("home.selectedDescription")}</p>
        </div>
        <div className="featured-grid">
          <FeatureCard project={zworkflow} index="01" />
          <FeatureCard project={tactics} index="02" />
          <FeatureCard project={actionChain} index="03" />
        </div>
      </section>
      <nav className="discipline-nav" aria-label={t("home.exploreDisciplines")}>
        {localizedTabs.map((tab, index) => (
          <InternalLink key={tab.id} className="discipline-link" href={tab.path}>
            <span className="index">{String(index + 1).padStart(2, "0")}</span>
            <h3>{tab.label}</h3>
            <p>{tab.description}</p>
            <span className="arrow" aria-hidden="true">↗</span>
          </InternalLink>
        ))}
      </nav>
    </>
  );
}

function ProjectPreview({ project }: { project: Project }) {
  const { t } = useI18n();
  return (
    <article id={"project-" + project.id} className="project-preview" tabIndex={-1}>
      <InternalLink className="project-preview-link" href={"/projects/" + project.id} onClick={(event) => rememberProjectOrigin(event, project.id)}>
        <div className="preview-media"><ProjectCover project={project} /></div>
        <div className="preview-copy reading-surface">
          <div className="preview-meta">
            <span>{project.index}</span>
            <span>{project.year}</span>
          </div>
          <h2>{project.title}</h2>
          <p className="preview-description">{project.description}</p>
          <ul className="tag-list" aria-label={project.title + " " + t("case.technologies")}>
            {project.tags.slice(0, 3).map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
          <span className="preview-link details-action"><span>{t("common.viewDetails")}</span><span aria-hidden="true">↗</span></span>
        </div>
      </InternalLink>
    </article>
  );
}

// A rendering study card: the same markup as ProjectPreview, opening the study's own page under the Rendering Studies hub.
export function RenderingProjectPreview({ project }: { project: RenderingProject }) {
  const { localizeRenderingProject, t } = useI18n();
  const localized = localizeRenderingProject(project);
  return (
    <article id={"project-" + localized.id} className="project-preview" tabIndex={-1}>
      <InternalLink className="project-preview-link" href={"/projects/rendering-studies/" + localized.id} onClick={(event) => rememberProjectOrigin(event, "rendering-studies")}>
        <div className="preview-media"><Image src={assetPath(localized.cover.poster)} alt={localized.cover.alt} width={1200} height={720} sizes="(max-width: 760px) 100vw, 50vw" unoptimized /></div>
        <div className="preview-copy reading-surface">
          <div className="preview-meta">
            <span>{localized.index}</span>
            <span>{localized.year}</span>
          </div>
          <h2>{localized.title}</h2>
          <p className="preview-description">{localized.description}</p>
          <ul className="tag-list" aria-label={localized.title + " " + t("case.technologies")}>
            {localized.tags.slice(0, 3).map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
          <span className="preview-link details-action"><span>{t("common.viewDetails")}</span><span aria-hidden="true">↗</span></span>
        </div>
      </InternalLink>
    </article>
  );
}

function RenderingProjectGrid() {
  return <div className="project-grid">{renderingProjects.map((project) => <RenderingProjectPreview key={project.id} project={project} />)}</div>;
}

function archiveGroupCopy(page: TabId, t: ReturnType<typeof useI18n>["t"]) {
  if (page === "design")
    return { title: t("archive.designTitle"), description: t("archive.designDescription") };
  return { title: t("archive.gamesTitle"), description: t("archive.gamesDescription") };
}

function ArchivePage({ page }: { page: TabId }) {
  const { localizeProjects, localizeTab, t } = useI18n();
  const localizedProjects = useMemo(() => localizeProjects(projects), [localizeProjects]);
  const meta = localizeTab(categoryMeta(page));
  const groupCopy = archiveGroupCopy(page, t);
  const categoryProjects = getTabProjects(localizedProjects, page);
  const releasedProjects = localizedProjects.technical.filter((project) => project.tier === "release");
  const studyProjects = localizedProjects.technical.filter((project) => project.tier === "study" && project.id !== "rendering-studies");

  return (
    <>
      <header className="archive-header">
        <span className="section-index reading-surface"><span className="type-reveal">{t("archive.kicker")}</span></span>
        <h1 className="reading-surface"><span className="type-reveal">{meta.label}</span></h1>
        <p className="reading-surface">{meta.description}</p>
        <ArchiveDecoration page={page} />
      </header>
      <section className="archive-body page-enter">
        {page === "technical" ? (
          <>
            <section className="archive-group" aria-labelledby="published-heading">
              <div className="archive-group-heading">
                <span>01</span>
                <div className="reading-surface">
                  <h2 id="published-heading">{t("archive.published")}</h2>
                  <p>{t("archive.publishedDescription")}</p>
                </div>
              </div>
              <div className="project-grid">
                {releasedProjects.map((project) => <ProjectPreview key={project.id} project={project} />)}
              </div>
              <a className="roadmap-slot focus-frame" href="https://github.com/Hubr1zz/ZFramework" target="_blank" rel="noreferrer">
                <span>{t("archive.nextRelease")}</span>
                <strong>ZFramework</strong>
                <small>{t("archive.inDevelopment")}</small>
              </a>
            </section>
            <section className="archive-group" aria-labelledby="studies-heading">
              <div className="archive-group-heading">
                <span>02</span>
                <div className="reading-surface">
                  <h2 id="studies-heading">{t("archive.studies")}</h2>
                  <p>{t("archive.studiesDescription")}</p>
                </div>
              </div>
              <div className="project-grid">
                {studyProjects.map((project) => <ProjectPreview key={project.id} project={project} />)}
              </div>
            </section>
            <section id="project-rendering-studies" className="archive-group" tabIndex={-1} aria-labelledby="rendering-studies-heading">
              <div className="archive-group-heading">
                <span>03</span>
                <div className="reading-surface">
                  <h2 id="rendering-studies-heading">{t("rendering.title")}</h2>
                  <p>{t("rendering.description")}</p>
                </div>
              </div>
              <RenderingProjectGrid />
            </section>
          </>
        ) : (
          <section className="archive-group" aria-labelledby="archive-projects-heading">
            <div className="archive-group-heading">
              <span>01</span>
              <div className="reading-surface">
                <h2 id="archive-projects-heading">{groupCopy.title}</h2>
                <p>{groupCopy.description}</p>
              </div>
            </div>
            <div className="project-grid">
              {categoryProjects.map((project) => <ProjectPreview key={project.id} project={project} />)}
            </div>
          </section>
        )}
      </section>
    </>
  );
}

function CaseVideo({ item }: { item: BoardItem }) {
  const { t } = useI18n();
  if (!item.video)
    return null;
  return <video key={item.video} src={assetPath(item.video)} poster={item.videoPoster ? assetPath(item.videoPoster) : undefined} width={item.videoWidth} height={item.videoHeight} controls playsInline preload="none" aria-label={item.videoAlt ?? item.title}><track kind="captions" /><a href={assetPath(item.video)}>{t("case.openVideo")}</a></video>;
}

function CaseMedia({ item, project, onExpand }: { item: BoardItem; project: Project; onExpand: (event: MouseEvent<HTMLButtonElement>, item: BoardItem) => void }) {
  const { t } = useI18n();
  if (item.video)
    return <div className="case-media"><CaseVideo item={item} /></div>;
  if (item.image)
    return <div className="case-media"><Image src={assetPath(item.image)} alt={item.imageAlt ?? item.title} width={item.imageWidth} height={item.imageHeight} sizes="(max-width: 900px) 100vw, 65vw" unoptimized /><button className="media-expand" type="button" onClick={(event) => onExpand(event, item)} aria-label={t("case.enlarge") + ": " + item.title}>{t("case.enlarge")} ↗</button></div>;
  // Document pages sit side by side like a contact sheet; each page opens full size in the image dialog.
  if (item.pages)
    return <div className="case-media case-pages"><ol>{item.pages.map((page) => <li key={page.src}><button type="button" onClick={(event) => onExpand(event, { ...item, image: page.src, imageAlt: page.alt, imageWidth: page.width, imageHeight: page.height })} aria-label={t("case.enlarge") + ": " + page.alt}><Image src={assetPath(page.src)} alt={page.alt} width={page.width} height={page.height} sizes="(max-width: 600px) 50vw, (max-width: 960px) 30vw, 18vw" unoptimized />{page.label && <span className="case-page-label">{page.label}</span>}</button></li>)}</ol></div>;
  if (item.diagram)
    return <div className="case-media"><FlowDiagram id={item.diagram} /></div>;
  if (item.visual)
    return <div className="case-media"><ProjectVisual project={project} /></div>;
  return null;
}

const relatedProjectIds: Partial<Record<string, string[]>> = { "tactics-design": ["card-dice-hunt-prototype"], "card-dice-hunt-prototype": ["tactics-design"], zworkflow: ["action-chain-weaver", "interaction"], "action-chain-weaver": ["interaction", "zworkflow"], interaction: ["action-chain-weaver", "zworkflow"] };

function relatedProjects(project: Project & { category: TabId }) {
  const preferred = relatedProjectIds[project.id] ?? [];
  const sameCategory = projects[project.category].filter((candidate) => candidate.id !== project.id).map((candidate) => candidate.id);
  const ids = [...preferred, ...sameCategory].filter((id, index, list) => list.indexOf(id) === index).slice(0, 2);
  return ids.map((id) => projects[project.category].find((candidate) => candidate.id === id) ?? Object.values(projects).flat().find((candidate) => candidate.id === id)).filter((candidate): candidate is Project => Boolean(candidate));
}

function ImageDialog({ item, onClose }: { item: BoardItem | null; onClose: () => void }) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog)
      return;
    if (!item) {
      if (dialog.open)
        dialog.close();
      return;
    }
    if (!dialog.open)
      dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [item]);

  // Native cancel and Close button provide keyboard closing; backdrop dismissal is pointer-only.
  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
  return <dialog className="image-dialog" ref={dialogRef} aria-labelledby="image-dialog-title" onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>{item && <><div className="image-dialog-header"><h2 id="image-dialog-title">{item.title}</h2><button type="button" className="dialog-close" onClick={onClose}>{t("case.close")}</button></div><div className="image-dialog-media"><Image src={assetPath(item.image ?? "")} alt={item.imageAlt ?? item.title} width={2000} height={1400} sizes="90vw" unoptimized /></div><div className="image-dialog-caption"><span>{item.imageAlt ?? item.title}</span><a href={assetPath(item.image ?? "")} target="_blank" rel="noreferrer">{t("case.openOriginal")}</a></div></>}</dialog>;
}

type TocEntry = { id: string; title: string };
type ExpandHandler = (event: MouseEvent<HTMLButtonElement>, item: BoardItem) => void;

function chapterHref(id: string) {
  return id === "overview" ? "#overview" : "#chapter-" + id;
}

function chapterNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function CaseBullets({ bullets }: { bullets: NonNullable<BoardItem["bullets"]> }) {
  return <ul className="case-bullets">{bullets.map((bullet, index) => <li key={bullet.title}><span>{chapterNumber(index)}</span><strong>{bullet.title}</strong><p>{bullet.text}</p></li>)}</ul>;
}

// Chapters stack as number and title, a full-width figure, then the copy: lead and details side by side, links and sources under the details, key points across both columns.
function CaseSection({ item, index, project, onExpand }: { item: BoardItem; index: number; project: Project; onExpand: ExpandHandler }) {
  const { t } = useI18n();
  const flipped = Boolean(item.video || item.image || item.diagram || item.visual) && index % 2 === 1;
  return (
    <section tabIndex={-1} className={"case-section" + (flipped ? " is-flipped" : "")} id={"chapter-" + item.id}>
      <header className="case-section-heading reading-surface">
        <span>{chapterNumber(index)}</span>
        <h2>{item.title}</h2>
      </header>
      <CaseMedia item={item} project={project} onExpand={onExpand} />
      <div className="case-copy reading-surface">
        <p className="case-lead">{item.description}</p>
        {item.details && <p>{item.details}</p>}
        {(item.href || item.sources?.length) ? <aside className="case-aside" aria-label={t("case.references")}>
          {item.href && item.download && <a className="case-source-link details-action" href={assetPath(item.href)} download><span>{item.linkLabel ?? t("common.viewSource")}</span><span aria-hidden="true">↓</span></a>}
          {item.href && !item.download && <a className="case-source-link details-action" href={item.href} target="_blank" rel="noreferrer"><span>{item.linkLabel ?? t("common.viewSource")}</span><span aria-hidden="true">↗</span></a>}
          {item.sources?.length ? <div className="case-sources"><p className="case-aside-label">{t("case.references")}</p>{item.sources.map((source) => <a key={source.href} href={source.href} target="_blank" rel="noreferrer"><span>{source.label}</span><span aria-hidden="true">↗</span></a>)}</div> : null}
        </aside> : null}
        {item.bullets?.length ? <CaseBullets bullets={item.bullets} /> : null}
      </div>
    </section>
  );
}

function CaseArticle({ article, index }: { article: NonNullable<Project["articles"]>[number]; index: number }) {
  const { t } = useI18n();
  const isDraft = article.status === "draft";
  return (
    <section tabIndex={-1} className="case-section case-section-article" id={"chapter-" + article.id}>
      <header className="case-section-heading reading-surface">
        <span>{chapterNumber(index)}</span>
        <h2>{article.title}</h2>
      </header>
      <div className="case-copy reading-surface">
        <p className="case-lead">{article.summary}</p>
        <div className="article-card-meta"><span>{article.language}</span>{isDraft && <small className="article-status">{t("case.draft")}</small>}</div>
        <a className="case-source-link details-action" href={article.href} target="_blank" rel="noreferrer"><span>{isDraft ? t("case.openDraft") : t("case.readArticle")}</span><span aria-hidden="true">↗</span></a>
      </div>
    </section>
  );
}

function CaseSections({ items, articles, project, onExpand }: { items: BoardItem[]; articles: NonNullable<Project["articles"]>; project: Project; onExpand: ExpandHandler }) {
  const { t } = useI18n();
  if (items.length)
    return <>{items.map((item, index) => <CaseSection key={item.id} item={item} index={index} project={project} onExpand={onExpand} />)}</>;
  if (articles.length)
    return <>{articles.map((article, index) => <CaseArticle key={article.id} article={article} index={index} />)}</>;
  if (!project.details)
    return null;
  return (
    <section tabIndex={-1} className="case-section" id="overview">
      <header className="case-section-heading reading-surface">
        <span>01</span>
        <h2>{t("case.overview")}</h2>
      </header>
      <div className="case-copy reading-surface"><p className="case-lead">{project.details}</p></div>
    </section>
  );
}

function CaseContents({ entries, onSelect }: { entries: TocEntry[]; onSelect: (id: string) => void }) {
  const { t } = useI18n();
  return (
    <nav className="case-contents reading-surface" aria-label={t("case.sections")}>
      <p>{t("case.inProject")}</p>
      <ol>{entries.map((entry, index) => <li key={entry.id}><a href={chapterHref(entry.id)} onClick={() => onSelect(entry.id)}><span>{chapterNumber(index)}</span>{entry.title}</a></li>)}</ol>
    </nav>
  );
}

function CaseRunner({ entries, activeSection, onSelect, category, projectId, resting, runnerRef }: { entries: TocEntry[]; activeSection: string; onSelect: (id: string) => void; category: TabId; projectId: string; resting: boolean; runnerRef: RefObject<HTMLElement | null> }) {
  const { t } = useI18n();
  const activeIndex = Math.max(0, entries.findIndex((entry) => entry.id === activeSection));
  return (
    <nav ref={runnerRef} className={"case-runner" + (resting ? " is-resting" : "")} aria-label={t("case.onThisPage")}>
      <ol>{entries.map((entry, index) => <li key={entry.id}><a href={chapterHref(entry.id)} aria-current={activeSection === entry.id ? "location" : undefined} onClick={() => onSelect(entry.id)}><span>{chapterNumber(index)}</span><span className="visually-hidden">{entry.title}</span></a></li>)}</ol>
      <p className="case-runner-current" aria-hidden="true"><span>{chapterNumber(activeIndex)}</span>{entries[activeIndex]?.title}</p>
      <BackLink category={category} projectId={projectId} className="case-runner-back" compact><span aria-hidden="true">←</span><span>{t("case.backProject")}</span></BackLink>
    </nav>
  );
}

function ProjectDetailContent({ project, category }: { project: Project & { category: TabId }; category: TabId }) {
  const { localizeBoardItems, localizeProject, localizeTab, t } = useI18n();
  const hasCaseMedia = Boolean(project.gallery?.length || project.image || project.visual);
  const articles = useMemo(() => project.articles ?? [], [project.articles]);
  const isComparative = articles.length > 0;
  const hasBoardContent = hasCaseMedia || project.id === "tactics-design" || project.id === "action-chain-weaver";
  // The Rendering Studies hub lists its studies instead of chapters, so it has no chapter index, runner or cover figure.
  const isRenderingHub = project.id === "rendering-studies";
  const items = useMemo(() => hasBoardContent ? localizeBoardItems(project.id, getBoardItems(project)) : [], [hasBoardContent, localizeBoardItems, project]);
  const [activeSection, setActiveSection] = useState(items[0]?.id ?? articles[0]?.id ?? "overview");
  const [dialogItem, setDialogItem] = useState<BoardItem | null>(null);
  const [runnerResting, setRunnerResting] = useState(true);
  const runnerRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const meta = localizeTab(categoryMeta(category));
  const tocEntries = useMemo(() => {
    if (isRenderingHub)
      return [];
    return items.length ? items.map((item) => ({ id: item.id, title: item.title })) : articles.length ? articles.map((article) => ({ id: article.id, title: article.title })) : project.details ? [{ id: "overview", title: t("case.overview") }] : [];
  }, [articles, isRenderingHub, items, project.details, t]);

  useEffect(() => {
    if (!tocEntries.length)
      return;
    const sections = tocEntries.map((entry) => document.getElementById(entry.id === "overview" ? "overview" : "chapter-" + entry.id)).filter((section): section is HTMLElement => section instanceof HTMLElement);
    let frame = 0;
    const updateActive = () => {
      frame = 0;
      const rootStyle = getComputedStyle(document.documentElement);
      const sectionStyle = sections[0] ? getComputedStyle(sections[0]) : null;
      const offset = (parseFloat(rootStyle.scrollPaddingTop) || 0) + (parseFloat(sectionStyle?.scrollMarginTop ?? "0") || 0) + 2;
      const current = sections.filter((section) => section.getBoundingClientRect().top <= offset).at(-1) ?? sections[0];
      if (current)
        setActiveSection(current.id.replace("chapter-", ""));
      if (runnerRef.current)
        setRunnerResting(runnerRef.current.getBoundingClientRect().top > parseFloat(getComputedStyle(runnerRef.current).top) + 1);
    };
    const scheduleUpdate = () => {
      if (frame)
        return;
      frame = window.requestAnimationFrame(updateActive);
    };
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    scheduleUpdate();
    return () => {
      if (frame)
        window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
    };
  }, [tocEntries]);

  function openImage(event: MouseEvent<HTMLButtonElement>, item: BoardItem) {
    triggerRef.current = event.currentTarget;
    setDialogItem(item);
  }

  function closeImage() {
    setDialogItem(null);
  }

  useEffect(() => {
    if (dialogItem)
      return;
    const trigger = triggerRef.current;
    if (!trigger)
      return;
    window.requestAnimationFrame(() => trigger.focus());
  }, [dialogItem]);

  return (
    <>
      <header className="case-header">
        <nav className="case-breadcrumb reading-surface" aria-label={t("case.breadcrumb")}>
          <InternalLink href={meta.path}>{meta.label}</InternalLink>
          <span aria-hidden="true">/</span>
          <span>{project.title}</span>
        </nav>
        <div className="case-heading reading-surface">
          <span className="section-index">{meta.label.toUpperCase()} / {project.year}</span>
          <h1>{project.title}</h1>
        </div>
        <span className="case-number" aria-hidden="true">{project.index}</span>
        <p className="case-intro reading-surface">{project.description}</p>
        <div className="case-facts reading-surface">
          <ul className="tag-list" aria-label={project.title + " " + t("case.technologies")}>
            {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
          {!isComparative && project.links.length > 0 && (
            <div className="project-links">
              {project.links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer"><span className="hover-shift-label"><span>{link.label}</span><span aria-hidden="true">↗</span></span></a>)}
            </div>
          )}
        </div>
        {!isComparative && project.details && (items.length > 0 || isRenderingHub) && <p className="case-summary reading-surface">{project.details}</p>}
        {project.attribution && <aside className="source-credit" aria-label={project.attribution.title}><div><span>{project.attribution.title}</span><p>{project.attribution.text}</p></div><div className="source-credit-links">{project.attribution.links.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noreferrer">{link.label} ↗</a>)}</div></aside>}
        {!tocEntries.length && !isRenderingHub && <div className="case-cover-figure"><ProjectCover project={project} /></div>}
        {tocEntries.length > 0 && <CaseContents entries={tocEntries} onSelect={setActiveSection} />}
      </header>
      {tocEntries.length > 0 && <CaseRunner entries={tocEntries} activeSection={activeSection} onSelect={setActiveSection} category={category} projectId={project.id} resting={runnerResting} runnerRef={runnerRef} />}
      {tocEntries.length > 0 && <div className="case-layout"><CaseSections items={items} articles={articles} project={project} onExpand={openImage} /></div>}
      {isRenderingHub && (
        <section className="case-layout rendering-hub" aria-labelledby="rendering-hub-heading">
          <div className="archive-group-heading">
            <span>01</span>
            <div className="reading-surface">
              <h2 id="rendering-hub-heading">{t("rendering.projects")}</h2>
            </div>
          </div>
          <RenderingProjectGrid />
        </section>
      )}
      {items.some((item) => item.image || item.pages) && <ImageDialog item={dialogItem} onClose={closeImage} />}
      <nav className="case-navigation" aria-label={t("case.navigation")}>
        <div className="case-navigation-heading"><span>{t("case.continue")}</span><span>{meta.label.toUpperCase()}</span></div>
        <div className="case-navigation-links">
          <BackLink category={category} projectId={project.id}><span className="case-navigation-card"><small>{t("case.returnArchive")}</small><strong>{t("case.backTo", { category: meta.label })}</strong><i aria-hidden="true">↗</i></span></BackLink>
          {relatedProjects(project).map((candidate) => localizeProject(candidate)).map((candidate) => <InternalLink key={candidate.id} href={"/projects/" + candidate.id} onClick={(event) => rememberProjectOrigin(event, candidate.id)}><span className="case-navigation-card"><small>{t("case.nextProject")}</small><strong>{candidate.title}</strong><i aria-hidden="true">↗</i></span></InternalLink>)}
        </div>
      </nav>
    </>
  );
}

export function ProjectDetail({ project, category }: { project: Project & { category: TabId }; category: TabId }) {
  const { localizeProject } = useI18n();
  const localizedProject = useMemo(() => localizeProject(project), [localizeProject, project]);
  return <PortfolioShell page={category}><ProjectDetailContent project={localizedProject} category={category} /></PortfolioShell>;
}

export function Portfolio({ page = "home" }: { page?: PageId }) {
  return <PortfolioShell page={page}>{page === "home" ? <HomePage /> : <ArchivePage page={page} />}</PortfolioShell>;
}
