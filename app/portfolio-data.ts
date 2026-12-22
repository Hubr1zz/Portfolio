export type TabId = "technical" | "games" | "design";
export type PageId = "home" | TabId;
export type ProjectLink = { label: string; href: string };
export type ProjectAttribution = { title: string; text: string; links: ProjectLink[] };
export type GalleryImage = { src: string; alt: string; width: number; height: number; label?: string };
export type Project = {
  id: string;
  index: string;
  title: string;
  eyebrow: string;
  year: string;
  description: string;
  details?: string;
  tags: string[];
  links: ProjectLink[];
  attribution?: ProjectAttribution;
  articles?: { id: string; title: string; summary: string; href: string; language: string; status?: "draft" }[];
  image?: string;
  // Chinese version of an image with baked-in text; same pixel size as `image`.
  imageZh?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  gallery?: GalleryImage[];
  visual?: "workflow" | "interaction" | "editor" | "prototype";
  featured?: boolean;
  tier?: "release" | "study";
  // Other tabs that also list this project, each with the card index it takes there; the case page keeps the home category.
  listedIn?: Partial<Record<TabId, string>>;
};
export type DiagramId = "workflow-knowledge" | "interaction-routing" | "interaction-state" | "interaction-context" | "workflow-overview" | "editor-overview" | "editor-navigation" | "editor-inspector" | "editor-scene" | "locomotion-search" | "locomotion-gait" | "vault-map" | "vault-loop" | "vault-structure" | "vault-ai-flow" | "action-chain-overview" | "action-chain-lifecycle" | "action-chain-composite" | "action-chain-reactors" | "action-chain-insertion";
export type BoardItem = {
  id: string;
  title: string;
  description: string;
  details?: string;
  bullets?: { title: string; text: string }[];
  layout?: "features" | "prose";
  sources?: ProjectLink[];
  href?: string;
  linkLabel?: string;
  download?: boolean;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  // Chinese version of an image with baked-in text; same pixel size as `image`.
  imageZh?: string;
  // Short clips live in public/videos ("/videos/…"); long ones are absolute R2 URLs. See "Videos" in AGENTS.md.
  video?: string;
  videoPoster?: string;
  videoAlt?: string;
  videoWidth?: number;
  videoHeight?: number;
  diagram?: DiagramId;
  visual?: boolean;
  pages?: GalleryImage[];
};

export const tabs: { id: TabId; label: string; count: string; description: string; path: string }[] = [
  {
    id: "technical",
    label: "Technical Projects",
    count: "06",
    description: "Production tools, gameplay architecture, procedural motion, and real-time rendering studies.",
    path: "/technical",
  },
  {
    id: "games",
    label: "Game Projects",
    count: "07",
    description: "Playable prototypes, game-jam productions, and systems-led experiments where design decisions were validated through implementation.",
    path: "/games",
  },
  {
    id: "design",
    label: "Design Projects",
    count: "04",
    description: "System design documents, comparative analysis, and an evolving library of design breakdowns.",
    path: "/design",
  },
];

export const projects: Record<TabId, Project[]> = {
  technical: [
    {
      id: "zworkflow",
      index: "01",
      title: "zWorkFlow",
      eyebrow: "AI-assisted game production",
      year: "2026",
      description:
        "A workbench for building games with AI agents that keeps design intent, project knowledge, and code connected, so a request is checked against what the game already does before any code is written.",
      details:
        "The first version was a Unity Editor workbench over OpenSpec records. It has since been rebuilt as a standalone desktop app that learns the project from its code, runs agent sessions itself, and asks people only to approve proposals and settle conflicts. The app is still in development.",
      tags: ["Unity", "Rust", "Tooling", "AI Agents"],
      links: [
        { label: "Version 1 on GitHub", href: "https://github.com/Hubr1zz/zWorkFlow" },
        { label: "Current app on GitHub", href: "https://github.com/Hubr1zz/ZWorkFlow-App" },
      ],
      visual: "workflow",
      featured: true,
      tier: "release",
    },
    {
      id: "action-chain-weaver",
      index: "02",
      title: "ActionChainWeaver",
      eyebrow: "Reactive action orchestration for Unity",
      year: "2026",
      description:
        "A Unity framework for strongly ordered resolution, branching action chains, and runtime injection, modification, or prevention—problems common in card games.",
      details:
        "A root FIFO and per-chain deque replace recursive execution. Composite actions yield children and continuations, while scoped Reactors can observe, modify, prevent, or extend the flow without coupling every effect to the original action.",
      tags: ["Unity", "C#", "Gameplay Architecture", "Card Games"],
      links: [{ label: "GitHub repository", href: "https://github.com/Hubr1zz/ActionChainWeaver" }],
      tier: "release",
    },
    {
      id: "interaction",
      index: "03",
      title: "Interaction System",
      eyebrow: "Reusable Unity architecture",
      year: "2026",
      description:
        "A composable Unity interaction layer that routes focus, click, and drag across 3D objects and UGUI through one target contract.",
      details:
        "Reusable Behaviour classes separate interaction logic from scene containers. Typed target callbacks, configurable input phases, UI pointer arbitration, and drag thresholds keep the input paths explicit.",
      tags: ["Unity", "C#", "UGUI", "Architecture"],
      links: [{ label: "GitHub repository", href: "https://github.com/Hubr1zz/InteractionSystem" }],
      visual: "interaction",
      tier: "release",
    },
    {
      id: "editor-tools",
      index: "04",
      title: "Unity Editor Tools",
      eyebrow: "Editor extensions & workflow adaptations",
      year: "2026",
      description:
        "I reworked Favorites and extended Inspector workflows in a customized editor workspace, with Scene Tools as an independent companion package.",
      tags: ["Unity 2022.3+", "Editor UX", "UPM"],
      links: [{ label: "GitHub repository", href: "https://github.com/Hubr1zz/UnityEditorTools" }],
      attribution: {
        title: "Built on vSeries",
        text: "My work extends the original vSeries tools: Favorites interaction and interface changes, Inspector workflows, and compatibility updates. The original plugins remain the foundation—please support their author.",
        links: [
          { label: "vFavorites2", href: "https://assetstore.unity.com/packages/tools/utilities/vfavorites-2-263643" },
          { label: "vFolders2", href: "https://assetstore.unity.com/packages/tools/utilities/vfolders-2-255470" },
          { label: "vHierarchy2", href: "https://assetstore.unity.com/packages/tools/utilities/vhierarchy-2-253397" },
          { label: "vInspector2", href: "https://assetstore.unity.com/packages/tools/utilities/vinspector-2-252297" },
          { label: "vTabs2", href: "https://assetstore.unity.com/packages/tools/utilities/vtabs-2-253396" },
        ],
      },
      visual: "editor",
      tier: "study",
    },
    {
      id: "procedural-motion",
      index: "05",
      title: "Procedural Locomotion",
      eyebrow: "Gameplay animation study",
      year: "2023",
      description:
        "A multi-legged locomotion prototype using sphere casts and raycasts to search for valid footholds around obstacles.",
      details:
        "Phase offsets keep the legs from moving together, while body position interpolates between average foot placement and a predicted movement target. If no valid foothold is available, movement stops instead of producing an unstable pose.",
      tags: ["Unity", "3D Math", "Physics", "Cinemachine"],
      links: [
        { label: "Technical case", href: "https://leonzhouziang.wixsite.com/leonzhou/technical-cases" },
        { label: "GitHub profile", href: "https://github.com/Hubr1zz" },
      ],
      image: "/images/tech-03.webp",
      imageAlt: "Unity editor showing a procedural multi-legged locomotion prototype",
      imageWidth: 1121,
      imageHeight: 629,
      tier: "study",
    },
    {
      id: "rendering-studies",
      index: "06",
      title: "Rendering Studies",
      eyebrow: "Real-time graphics",
      year: "2026",
      description:
        "Larger real-time rendering projects, each with its own page: followed through its versions, or taken apart effect by effect.",
      details:
        "A study either follows one effect through several versions on video, or breaks it down with pictures of the same view before and after each step. Smaller one-off shader experiments are collected below the studies.",
      tags: ["HLSL", "Unity URP", "Pixel art"],
      links: [{ label: "GitHub profile", href: "https://github.com/Hubr1zz" }],
      image: "/images/marsh-water/v5.webp",
      imageAlt: "Marsh water at 18:00 with sunlight glinting off the waves between reed banks",
      imageWidth: 1920,
      imageHeight: 1080,
      featured: true,
      tier: "study",
    },
  ],
  games: [
    {
      id: "fractal-shelter",
      index: "01",
      title: "Fractal Shelter",
      eyebrow: "Comic-panel puzzle game in development",
      year: "2026",
      description:
        "A 3D puzzle game played by moving the panels of a comic: one facility seen through many live cameras, where items become panels and every anomaly obeys a rule you can learn.",
      details:
        "I direct the game in a three-person core team and handle gameplay engineering, technical design, visuals, editor tools, system design, and UX. This page follows our Gate II pitch, from the core idea and mechanics to the playable prototype, pipeline, and roadmap.",
      tags: ["Game Director", "Puzzle Design", "Unity 6", "Editor Tools"],
      links: [
        { label: "Play on Itch.io", href: "https://leon-zhou.itch.io/fractalshelterprototype" },
        { label: "Watch trailer", href: "https://drive.google.com/file/d/1IX0fxcsUOGqvch-f8yeyMLnEMemrxamS/view" },
        { label: "View pitch deck", href: "https://docs.google.com/presentation/d/1v7y9YwD2rTSSQL-b9VE_r8g9K5hg1lTJ2rZGc6G0ufw/edit?usp=sharing" },
      ],
      gallery: [
        { src: "/images/portfolio/fractal-shelter-cover.webp", alt: "Fractal Shelter title slide beside an in-engine canvas of comic panels", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-essence.webp", alt: "Fractal Shelter in three ideas: panels are space, items are keys, anomalies are rules", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-narrative.webp", alt: "Mr. C concept art beside his want and need tracks across the levels", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-panels.webp", alt: "One 3D facility with color-coded camera volumes, each feeding a comic panel on the canvas", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-items.webp", alt: "A tape cut out of the scene as an item panel and dragged onto the gramophone", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-gates.webp", alt: "Progression map with knowledge, ability, and perspective gates and their in-engine examples", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-levels.webp", alt: "The four prototype levels and the Quiet Librarian’s hearing rules in the Audio Archive", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-pipeline.webp", alt: "Greybox, camera render, and canvas stages beside the target art direction concept", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-tools.webp", alt: "Custom Unity editor tools: a panel layout canvas, a panel camera inspector, and a top-down area map", width: 2000, height: 1125 },
        { src: "/images/portfolio/fractal-shelter-scope.webp", alt: "Prototype scope, full-release targets, and the production roadmap", width: 2000, height: 1125 },
      ],
    },
    {
      id: "ariadne",
      index: "02",
      title: "Ariadne",
      eyebrow: "Two-week course project on “Labyrinth”",
      year: "2026",
      description:
        "A first-person maze inside a vinyl record. Strike the all-white floor with a needle to move through a widower’s memories of his violinist wife, and discover at the end that the maze is the record and its noises were her violin piece.",
      details:
        "A two-week course assignment on the theme Labyrinth that had to surprise the player twice, built by two people with AI tools. My teammate designed and built the scenes; I refined the gameplay, the visual and audio feedback, and performance. This page lists the problems I found and how each iteration solved them.",
      tags: ["Mechanic Iteration", "Audio-Visual Feedback", "Performance", "AI-assisted"],
      links: [{ label: "Watch video", href: "https://pub-30230b5a750a48db8189dfdc8e9b6e27.r2.dev/ariadne-playthrough-web.mp4" }],
      listedIn: { design: "04" },
      gallery: [
        { src: "/images/portfolio/ariadne-cover.webp", alt: "The Ariadne record sleeve, printed with a labyrinth, beside its vinyl disc", width: 1600, height: 800 },
        { src: "/images/portfolio/ariadne-record.webp", alt: "As the ending pulls back from the needle, the maze turns out to be the grooves of the Ariadne record, with the memory rooms set into them", width: 1600, height: 800 },
        { src: "/images/portfolio/ariadne-score.webp", alt: "The needle retraces the route and draws a five-line staff, turning the black dots into notes", width: 1600, height: 800 },
        { src: "/images/portfolio/ariadne-strike-dots.webp", alt: "Recreated for this page: in the first version every dot was visible, so after striking one, the rest formed a black trail across the white maze", width: 1600, height: 800 },
        { src: "/images/portfolio/ariadne-note-dot.webp", alt: "The moment the sound wave reaches a hidden dot: the dot appears, sends out a ripple, and ink starts to spread", width: 1600, height: 800 },
      ],
    },
    {
      id: "punch-in-rush",
      index: "03",
      title: "Punch-in Rush",
      eyebrow: "Movement prototype → parkour game",
      year: "2025",
      description:
        "A first-person parkour game about a frantic morning commute: wall-run, wall-grab, and dash across a stylized city to reach work on time.",
      details:
        "The project began as a high-mobility combat study, then deliberately narrowed its scope around the character controller. Responsiveness, momentum, readable routes, and level iteration became the primary design material.",
      tags: ["Unity", "Character Controller", "Parkour", "Iteration"],
      links: [
        { label: "Play on Itch.io", href: "https://leon-zhou.itch.io/punchinrush" },
        { label: "Watch video", href: "https://youtu.be/HvlybNRaYVQ" },
        { label: "Read devlog", href: "https://leonzhouziang.notion.site/1c7ca7501690802cb125f737304092ee?v=1c7ca75016908036b2b5000c5f304776" },
      ],
      gallery: [
        { src: "/images/portfolio/punch-overview.webp", alt: "Punch-in Rush overview and playable links", width: 1600, height: 731 },
        { src: "/images/portfolio/punch-concept.webp", alt: "Punch-in Rush concept, movement model, and design principles", width: 1600, height: 731 },
        { src: "/images/portfolio/punch-level-design.webp", alt: "Punch-in Rush level design iterations", width: 1600, height: 731 },
        { src: "/images/portfolio/punch-technical.webp", alt: "Punch-in Rush character controller and rendering studies", width: 1600, height: 731 },
      ],
      featured: true,
    },
    {
      id: "card-dice-hunt-prototype",
      index: "04",
      title: "Card & Dice Hunt Prototype",
      eyebrow: "Tactical card-RPG prototype",
      year: "2025",
      description:
        "A compact prototype built in one week to test the hunting and showdown loop of a larger, Kingdom Death: Monster-inspired tactical game design.",
      details:
        "Cards and dice combine uncertainty with preparation: players gather food, preparedness, and target tokens during the hunt, then spend limited energy to attack, dodge, or rest during the showdown.",
      tags: ["Systems Design", "Card Combat", "Rapid Prototyping", "Playtesting"],
      links: [
        { label: "Play on Itch.io", href: "https://leon-zhou.itch.io/rpg-demo" },
        { label: "Watch video", href: "https://youtu.be/JI4dIV5Zk6o" },
        { label: "Main project website", href: "https://hubr1zz.github.io/HuntingInDarkness/" },
      ],
      gallery: [
        { src: "/images/portfolio/hunt-overview.webp", alt: "Card & Dice Hunt Prototype playable build", width: 1600, height: 731 },
        { src: "/images/portfolio/hunt-design.webp", alt: "Card & Dice Hunt Prototype inspiration and design document", width: 1600, height: 731 },
        { src: "/images/portfolio/hunt-systems.webp", alt: "Card & Dice Hunt Prototype combat actions, rules, and event balancing", width: 1600, height: 731 },
        { src: "/images/portfolio/hunt-production.webp", alt: "Card & Dice Hunt Prototype Unity tooling and art pipeline", width: 1600, height: 731 },
      ],
    },
    {
      id: "outlaws-dead-end",
      index: "05",
      title: "Outlaw’s Deadend",
      eyebrow: "GMTK Game Jam 2025",
      year: "2025",
      description:
        "A puzzle game built around a preset action loop. Players alter the loop with jump pads and blockers to guide an outlaw to each destination.",
      details:
        "As team lead, programmer, and designer, I translated GMTK 2025’s theme “Loop” into both the character’s constraint and the player’s planning space, then supported the team with a custom level editor and shared asset workflow.",
      tags: ["Team Lead", "Puzzle Design", "Unity Tools", "Game Jam"],
      links: [
        { label: "Play on Itch.io", href: "https://leon-zhou.itch.io/outlaws-dead-end" },
        { label: "Watch video", href: "https://youtu.be/LEBErr-W2pE" },
      ],
      gallery: [
        { src: "/images/portfolio/outlaws-overview.webp", alt: "Outlaw’s Deadend overview and core loop", width: 1600, height: 731 },
        { src: "/images/portfolio/outlaws-systems.webp", alt: "Outlaw’s Deadend puzzle rules and level editor", width: 1600, height: 731 },
        { src: "/images/portfolio/outlaws-teamwork.webp", alt: "Outlaw’s Deadend team roles and production workflow", width: 1600, height: 731 },
      ],
    },
    {
      id: "alive",
      index: "06",
      title: "Alive",
      eyebrow: "Team card / simulation game",
      year: "2025",
      description:
        "A playful simulation built around the theme “Everything is Alive”: objects eat, produce new resources, and must be fed and raised by the player.",
      details:
        "The system turns familiar work and investment behaviors into living card relationships. As team lead, I organized the art pipeline, documented asset requirements, and shared the project’s 500-yuan prize with the team.",
      tags: ["Team Lead", "Systems Design", "ScriptableObjects", "Simulation"],
      links: [
        { label: "Play on Itch.io", href: "https://leon-zhou.itch.io/alive" },
        { label: "Watch video", href: "https://youtu.be/0MTk48wgJoM" },
      ],
      gallery: [
        { src: "/images/portfolio/alive-overview.webp", alt: "Alive game overview and everything-is-alive theme", width: 1600, height: 731 },
        { src: "/images/portfolio/alive-systems.webp", alt: "Alive emergent systems and configurable card outputs", width: 1600, height: 731 },
        { src: "/images/portfolio/alive-teamwork.webp", alt: "Alive team leadership and production process", width: 1600, height: 731 },
      ],
    },
    {
      id: "top-hotpot",
      index: "07",
      title: "Top Hotpot",
      eyebrow: "VR cooking simulation",
      year: "2024",
      description:
        "A VR hotpot simulation where ingredients cook, overcook, drift beneath the broth, and visibly change as they approach their ideal serving time.",
      details:
        "The project remakes an earlier 2D experimental game in 3D. Buoyancy and randomized forces simulate boiling water, material color interpolates through cooking states, and most food assets were modeled in Blender.",
      tags: ["VR", "Physics", "Shader", "Blender"],
      links: [{ label: "Watch video", href: "https://youtu.be/YI5XWamgaiQ" }],
      gallery: [
        { src: "/images/portfolio/top-hotpot-overview.webp", alt: "Top Hotpot VR cooking loop", width: 1600, height: 749 },
        { src: "/images/portfolio/top-hotpot-engineering.webp", alt: "Top Hotpot ingredient simulation and cooking state implementation", width: 1600, height: 749 },
        { src: "/images/portfolio/top-hotpot-art.webp", alt: "Top Hotpot water effects and Blender asset production", width: 1600, height: 751 },
      ],
    },
  ],
  design: [
    {
      id: "tactics-design",
      index: "01",
      title: "Tactical Game Design Document",
      eyebrow: "Personal system-design project",
      year: "Ongoing",
      description:
        "A long-term independent game project in active development, maintained in Obsidian as a 30,000-word design document.",
      details:
        "The vault develops the game from its pillars and art direction through the hunt, showdown, settlement, and detailed mechanics, while keeping inspirations, references, examples, terminology, and AI-assisted maintenance clearly separated.",
      tags: ["Systems Design", "Obsidian", "Linked Documentation", "Card & dice"],
      links: [
        { label: "Project website", href: "https://hubr1zz.github.io/HuntingInDarkness/" },
        { label: "GitHub design document", href: "https://github.com/Hubr1zz/GameDesignVault" },
        { label: "Legacy Notion document", href: "https://www.notion.so/leonzhouziang/KDM-inspired-tactic-game-design-63affac2d3d843b5bad6e01835a1fba1?p=2a0ca75016908091a97ac2a359c6e375&pm=s" },
      ],
      image: "/images/portfolio/tactics-gameplay-overview.webp",
      imageZh: "/images/portfolio/tactics-gameplay-overview-zh.webp",
      imageAlt: "One-page overview of Hunting in Darkness: the player flow, campaign contents, the Settlement, Hunt, and Showdown loop with expected shares, flip-card combat, progression through flaws, open questions, and five reference images",
      imageWidth: 2000,
      imageHeight: 1125,
      featured: true,
    },
    {
      id: "comparative-writing",
      index: "02",
      title: "Comparative Game Analysis",
      eyebrow: "Gameplay-oriented essays",
      year: "Ongoing",
      description:
        "Short-form essays examining how games position themselves, screen players, and produce different strategic behaviors through small systemic changes.",
      details:
        "A growing essay collection with completed essays and work in progress across comparative game analysis, champion identity, and system design.",
      tags: ["Critical Analysis", "Player Segmentation", "Systems"],
      articles: [
        {
          id: "elden-ring",
          title: "Elden Ring and the Souls-like formula",
          summary: "A comparative essay on how Elden Ring changes the relationship between challenge, exploration, and the players a Souls-like game invites.",
          href: "https://docs.qq.com/doc/DWkdJTnVvUURTRHpU",
          language: "Mandarin",
        },
        {
          id: "lol-dota",
          title: "League of Legends / Dota: systems and strategy",
          summary: "A side-by-side reading of how differences in rules and constraints shape strategic decisions, player behavior, and each game’s identity.",
          href: "https://docs.qq.com/doc/DWm5td0ZHUVBDem9v",
          language: "Mandarin",
        },
        {
          id: "league-of-legends-design",
          title: "League of Legends Design",
          summary: "A critique of champion identity, gameplay fantasy, and passive-ability differentiation, with proposals for clearer synergy between abilities.",
          href: "https://leonzhouziang.notion.site/League-of-Legends-Design-37cca75016908037a9f0de4373febf4f",
          language: "English",
        },
        {
          id: "delta-force-operations",
          title: "Delta Force: improving Operations",
          summary: "A work-in-progress comparison of Delta Force and Escape from Tarkov, examining combat feel, player skill, map flow, and the trade-offs between fighting and looting.",
          href: "https://leonzhouziang.notion.site/3bcca75016908087918ee4822ddd7aed?pvs=73",
          language: "Mandarin",
          status: "draft",
        },
      ],
      links: [
        { label: "Elden Ring essay", href: "https://docs.qq.com/doc/DWkdJTnVvUURTRHpU" },
        { label: "LoL / Dota essay", href: "https://docs.qq.com/doc/DWm5td0ZHUVBDem9v" },
        { label: "League of Legends Design", href: "https://leonzhouziang.notion.site/League-of-Legends-Design-37cca75016908037a9f0de4373febf4f" },
        { label: "Delta Force: improving Operations", href: "https://leonzhouziang.notion.site/3bcca75016908087918ee4822ddd7aed?pvs=73" },
      ],
    },
    {
      id: "design-vault",
      index: "03",
      title: "Design Breakdown Notes",
      eyebrow: "Ongoing design journal",
      year: "Ongoing",
      description:
        "A working library of good and bad design examples, broken down to preserve reusable lessons rather than isolated opinions.",
      tags: ["Design Research", "Breakdowns", "Knowledge Base"],
      links: [{ label: "Notion notebook", href: "https://www.notion.so/leonzhouziang/Game-design-analysis-212ca7501690809586fbd4c37af7e12c?source=copy_link" }],
    },
  ],
};

export const flatProjects = (Object.entries(projects) as [TabId, Project[]][]).flatMap(([category, categoryProjects]) => categoryProjects.map((project) => ({ ...project, category })));

export function getProjectBySlug(slug: string) {
  return flatProjects.find((project) => project.id === slug);
}

export function getTabProjects<T extends Project>(groups: Record<TabId, T[]>, tab: TabId) {
  const listed = Object.values(groups).flat().flatMap((project) => {
    const index = project.listedIn?.[tab];
    return index ? [{ ...project, index }] : [];
  });
  return [...groups[tab], ...listed].sort((a, b) => a.index.localeCompare(b.index));
}

function boardImage(image: GalleryImage) {
  return { image: image.src, imageAlt: image.alt, imageWidth: image.width, imageHeight: image.height };
}

export function getBoardItems(project: Project): BoardItem[] {
  if (project.id === "zworkflow") {
    return [
      {
        id: "version-one",
        title: "Version 1: a workbench inside the Unity Editor",
        description: "The first version was a Unity Editor window over OpenSpec records: design documents became Draft Changes, a person approved them, and AI agents implemented, synced, and archived them.",
        details: "Codex, Claude Code, Cursor, and other AI coding tools shared the same Skills and records through thin adapters. The workbench listed Specs and Changes, drew their dependencies as a graph, catalogued the project's plugins and systems, and marked every code reference as valid, modified, or missing, so an approval rested on the current files rather than on what an agent remembered.",
        image: "/images/portfolio/zworkflow-v1-spec-evidence.webp",
        imageAlt: "The version 1 Unity workbench: the Spec list beside one Spec's code evidence, with each reference marked as modified or valid",
        imageWidth: 1600,
        imageHeight: 985,
        sources: [{ label: "Workflow overview", href: "https://github.com/Hubr1zz/zWorkFlow/blob/main/WORKFLOW_OVERVIEW.md" }],
      },
      {
        id: "version-one-lessons",
        title: "What a real project showed about version 1",
        description: "On a real game project the records fell behind the code: most Changes stayed drafts after their tasks were done, none was ever synced or archived, and most code evidence no longer matched its files.",
        details: "The lifecycle asked a person to review more than anyone would, so agents ended up writing Specs after the code instead of before it. The relationship graph, readable with a handful of nodes, became a pile of overlapping cards once the project had dozens of Specs. The lesson was to rebuild instead of patching: hide the process from the user and let the tool keep its own records up to date.",
        image: "/images/portfolio/zworkflow-v1-relationship-graph.webp",
        imageAlt: "The version 1 relationship graph on a real project: dozens of Spec and Change cards overlapping into an unreadable cluster",
        imageWidth: 1600,
        imageHeight: 985,
      },
      {
        id: "rebuild",
        title: "Version 2: a standalone app, rebuilt from scratch",
        description: "zWorkFlow is now a desktop app for developers who build games by talking to AI agents: describe a change, approve a short proposal, and let the app keep the project's knowledge current.",
        details: "The app is built with Tauri, Rust, and React. Its interface, a command-line tool, and an MCP server share one set of backend services, so an agent works through exactly the operations a person sees. Claude Code and Codex sessions run inside the app, and the old Unity workbench was reduced to a toolbar button that opens it. A request now takes five steps: describe it in one place, read a proposal that names conflicts and missing information, approve it, let an agent implement it, and the result is recorded automatically for later work. The first release targets Unity projects on Windows.",
        diagram: "workflow-overview",
      },
      {
        id: "project-knowledge",
        title: "Knowledge built from code; people step in at proposals and conflicts",
        description: "Instead of asking people to review every record, the app analyses an existing project on its own and stops only when a request collides with what it has recorded.",
        bullets: [
          { title: "Automatic intake", text: "Connecting a project reads its code into design records and engineering facts marked as unconfirmed; they still take part in every conflict check." },
          { title: "Confirmation on contact", text: "A record is confirmed only when a change touches it, so the review effort grows with the change rather than with the size of the project." },
          { title: "Conflicts always stop", text: "Whatever the approval setting, a change that contradicts a recorded rule pauses with the code and the record side by side, including a one-click answer that the record is wrong and the code is right." },
          { title: "Large requests are split", text: "A broad request is broken into smaller changes on a canvas, where each one waits for the changes it depends on." },
        ],
        diagram: "workflow-knowledge",
      },
      {
        id: "workbench-rework",
        title: "In development: a workbench built around the conversation",
        description: "The current rework puts the conversation with the agent in the middle of the screen and turns the canvas into a view of every agent session, grouped by game module.",
        bullets: [
          { title: "Three columns", text: "Modules and sessions on the left, the conversation in the centre with its input at the bottom, and Documents, Parameters, and Assets tabs on the right. This replaces a sidebar of six sections and more than a dozen pages." },
          { title: "Agent canvas", text: "Each module groups its Changes as cards; colours show which sessions are running, waiting for an answer, queued, or finished, and lines show prerequisites and blockers." },
          { title: "Rules apart from values", text: "Design records state rules and refer to tuning parameters by name. Changing a value creates no Change and no proposal, and constraints between parameters are checked whenever a value changes." },
          { title: "Undo by turn", text: "Every agent turn will leave a checkpoint, so the last turn, or everything after a chosen turn, can be rolled back." },
        ],
      },
      {
        id: "current-problems",
        title: "Current problems and where the design is heading",
        description: "Tests on a real project show the new direction works, but four problems are shaping the next round of changes.",
        bullets: [
          { title: "Records that say too much", text: "Records built from code sometimes state a broader rule than the code supports, which can raise false conflicts. Doubts now have to stay in the record's open questions, and every conflict carries its evidence so a wrong record costs one click." },
          { title: "The cost of finding everything", text: "A relationship graph did not help agents find more of the systems a request touches, and keeping the full scope raised token use. Agents now read through the code index and write each record once; saving tokens is a working rule rather than a selling point." },
          { title: "Too many questions", text: "A single request could raise several questions and leave assumptions to confirm. Intake and planning now ask only what would change the design." },
          { title: "One writer at a time", text: "Only one session could write code at a time. Sessions predicted not to touch the same files will write in parallel behind file leases, while compiling and testing still run one at a time." },
        ],
      },
    ];
  }

  if (project.id === "action-chain-weaver") {
    return [
      {
        id: "problem",
        title: "One sentence: turn a growing game flow into an explicit action chain",
        description: "A card-game attack is rarely one function call: it may select a target, perform a check, deal damage, trigger healing or a counterattack, wait for input, and create still more actions.",
        details: "ActionChainWeaver breaks that flow into small GameActions and lets a non-recursive queue resolve them one at a time. A Root Action owns the complete request, a Chain records its causal descendants, Composite Actions describe multi-step control flow, and Reactors observe or alter individual nodes without hard-wiring every possible effect into the original action.",
        diagram: "action-chain-overview",
      },
      {
        id: "lifecycle",
        title: "Exactly when a Reactor can affect an Action",
        description: "Every Action crosses two reaction windows: BeforeExecution runs before gameplay logic and may modify or prevent it; AfterResolved runs only after the Action has an explicit outcome.",
        details: "The Engine first takes an Action.Before work item, collects matching BeforeExecution Reactors, and executes them in deterministic order. A prevented Action skips Execute but still resolves as Prevented and enters AfterResolved. Otherwise a normal Action runs ExecuteAsync, or a Composite emits its next child. After the outcome becomes Succeeded, Failed, Prevented, or Cancelled, AfterResolved Reactors may observe that fact and enqueue follow-up work.",
        diagram: "action-chain-lifecycle",
      },
      {
        id: "composite",
        title: "Composite Actions grow the flow without recursive execution",
        description: "A parent such as AttackAction yields one child at a time and places its own continuation behind that child in the same work deque.",
        details: "For an attack, the queue expands into Check.Before followed by Attack.Continuation. When the check finishes, the continuation reads the child outcome and either emits Damage.Before plus another continuation, or resolves the parent. Nested Composites repeat the same queue protocol, so deep action trees do not add C# call-stack depth and every child remains visible to Reactors and the debugger.",
        diagram: "action-chain-composite",
      },
      {
        id: "reactors",
        title: "Which Reactors are collected for this specific Action",
        description: "Reactor scope answers where a rule comes from; timing, action type, Matches, and ReactionGate decide whether it actually runs now.",
        details: "The registry gathers global rules, Source and Target entity rules, Chain rules, inherited subtree or descendant rules, and local rules. It then filters by Before/After timing and observed Action type, applies gameplay conditions and external suppression, and sorts by type specificity, priority, then registration order. An attack against a Boss therefore collects the Hero’s Source effects and that Boss’s Target effects, while attacking a Slime never triggers the Boss’s Reactors.",
        diagram: "action-chain-reactors",
      },
      {
        id: "insertion",
        title: "A reaction chooses where its derived Action enters the chain",
        description: "Immediate work runs before the parent continuation; bottom work waits behind the chain’s existing nodes.",
        details: "Counterattacks, thorns, and other effects that must resolve now use EnqueueImmediate at the deque head. Deferred cleanup or effects that should wait for the current local flow use EnqueueToBottom at the tail. Both remain inside the same causal Chain, inherit the appropriate subtree Reactors, and are visible in the same deterministic trace.",
        diagram: "action-chain-insertion",
      },
      {
        id: "outcomes",
        title: "Outcomes, presentation, safety, and debugging remain separate",
        description: "The framework keeps gameplay facts, visual projection, infrastructure invariants, and diagnostic recording in distinct layers so none can masquerade as another gameplay response.",
        bullets: [
          { title: "Four outcomes", text: "Succeeded, Failed, Prevented, and Cancelled distinguish rule failure from pre-emptive blocking and player cancellation." },
          { title: "Presentation boundary", text: "Animations, audio, and floating text are requests in a separate PresentationSystem; an action chooses whether to await their real lifecycle." },
          { title: "Infrastructure guards", text: "Non-negotiable engine invariants run before enqueue and cannot be suppressed by a gameplay Buff or ReactionGate." },
          { title: "Loop protection", text: "A per-chain action budget stops direct and indirect response loops, records the recent causal trace, and lets the next Root request continue." },
          { title: "Visual debugger", text: "The Unity Editor window exposes root requests, the work deque, registered Reactors, causal trees, outcomes, breakpoints, and step-through execution." },
        ],
        layout: "features",
        sources: [
          { label: "ActionQueue guide", href: "https://github.com/Hubr1zz/ActionChainWeaver/blob/main/ActionQueue/GETTING_STARTED.md" },
          { label: "PresentationSystem guide", href: "https://github.com/Hubr1zz/ActionChainWeaver/blob/main/Presentation/README.md" },
        ],
      },
    ];
  }

  if (project.id === "interaction") {
    return [
      {
        id: "unified-routing",
        title: "One interaction state machine for 3D objects and UGUI",
        description: "In one sentence: a single InteractionSystem turns Physics and GraphicRaycaster hits into the same Hover, Click, Drag, and Drop lifecycle.",
        details: "The system resolves the top UI Graphic and the nearest valid 3D Collider into an InteractableObject, then evaluates both through one deterministic dispatcher. Scene objects therefore do not need separate input logic merely because one lives in world space and another lives on a Canvas.",
        diagram: "interaction-routing",
      },
      {
        id: "pointer-state",
        title: "Press capture keeps the lifecycle deterministic",
        description: "Once the pointer goes down, the original object owns that press until release or cancellation—even if the cursor leaves a small target.",
        details: "Hover is updated from the current hit, but Pressed stores the captured object and position. Movement beyond the configured threshold promotes the interaction into Dragging; otherwise a release inside the original target becomes Click. Release, disable, destruction, focus loss, pause, and system shutdown each take an explicit path so no object remains stuck in a hovered or dragged state.",
        diagram: "interaction-state",
      },
      {
        id: "behaviour-context",
        title: "Composable Behaviours communicate through one context",
        description: "An InteractableObject contains multiple ordinary serialized Behaviours instead of requiring a new MonoBehaviour for every interaction effect.",
        details: "Each Behaviour opts into focused interfaces such as hover, click, drag, or drop. InteractionContext carries the pointer phase, current hit, captured source, and candidate drop target, so a card slot can query the dragged card’s Behaviour or Component without the dispatcher knowing their game-specific types. Global and per-category switches can disable behaviour without changing the state machine.",
        diagram: "interaction-context",
      },
      {
        id: "targeting-safety",
        title: "Targeting, lifecycle safety, and the hot path",
        description: "The package makes scene dependencies and cancellation behaviour explicit while keeping per-frame targeting predictable.",
        bullets: [
          { title: "Explicit scene references", text: "The interaction camera is assigned in the Inspector or through an API; the package does not silently search for Main Camera." },
          { title: "Intentional dragging", text: "A configurable distance threshold separates click from drag, and drop candidates receive enter, over, exit, acceptance, and final drop callbacks." },
          { title: "Predictable cleanup", text: "Disable, destroy, focus loss, pause, and shutdown generate cancellation or exit callbacks instead of abandoning captured state." },
          { title: "Lean dispatch", text: "The hot path avoids LINQ, generic reflection, and MethodInfo.Invoke; Behaviour lists and interface routing stay explicit." },
        ],
        layout: "features",
        sources: [{ label: "InteractionSystem README", href: "https://github.com/Hubr1zz/InteractionSystem" }],
      },
    ];
  }

  if (project.id === "editor-tools") {
    return [
      {
        id: "editor-navigation",
        title: "Reworking the Favorites workflow",
        description: "I reworked the Favorites interface so the Project overlay and standalone window share the same interaction model.",
        bullets: [
          { title: "Shared interface", text: "Reuse the window UI inside Project, keeping grid/list views and page navigation consistent." },
          { title: "Input and lifecycle", text: "Consume overlay interactions, clean up detached windows, and release the embedded renderer when the overlay closes." },
          { title: "Predictable activation", text: "Choose Space, Alt, or Tab and track key-down/up with focus-loss cleanup." },
        ],
        layout: "features",
        diagram: "editor-navigation",
        sources: [
          { label: "Interface & lifecycle changes", href: "https://github.com/Hubr1zz/UnityEditorTools/commit/f0563d2117b3cbbe425136bd5d7796ac8256423c" },
          { label: "Activation & settings changes", href: "https://github.com/Hubr1zz/UnityEditorTools/commit/34adbd16ee714a5ce6a445630745a17d4171cca4" },
        ],
      },
      {
        id: "inspector-workflow",
        title: "Inspector workflows beyond the default list",
        description: "The Inspector additions change how component-heavy hierarchies are navigated: isolate the active component, then operate on matching components as a group.",
        bullets: [
          { title: "Component tabs", text: "Switch from the traditional list to tabs, keep multiple components active, and toggle their enabled state." },
          { title: "Child Components", text: "Group descendants by type, search or filter Root and Inactive, batch enable or disable, and select or remove components." },
          { title: "Unified settings", text: "One Tools/EditorTools/Settings window organizes the five tools with short option explanations." },
        ],
        layout: "features",
        diagram: "editor-inspector",
        sources: [
          { label: "Inspector component workflows", href: "https://github.com/Hubr1zz/UnityEditorTools/commit/25fdf2390d832edec91f1c1212410ae93c9aea69" },
          { label: "Child Components window", href: "https://github.com/Hubr1zz/UnityEditorTools/commit/19509d329438773b80738290a9306316aaa5c3fc" },
        ],
      },
      {
        id: "compatibility",
        title: "Keeping the workspace usable across Unity versions",
        description: "I adapted newer Unity instance and entityID changes, fixed detached Inspector component windows, stabilized the Unity toolbar preview, and made the model preview background configurable.",
        layout: "prose",
        sources: [
          { label: "Compatibility fixes", href: "https://github.com/Hubr1zz/UnityEditorTools/commit/822e456a848f2955ad9118a60606798d3cb82181" },
          { label: "Version 0.1.5 changelog", href: "https://github.com/Hubr1zz/UnityEditorTools/commit/4b142b6ed2a4d71c6dfc887454562a9b4fef8172" },
        ],
      },
      {
        id: "editor-scene",
        title: "Scene tools as an independent package",
        description: "Scene Tools is a separate companion package for the editor workspace.",
        bullets: [
          { title: "Camera follow & LookAt", text: "SceneView follows the target and looks toward it." },
          { title: "Rotation root", text: "Set an object as a shared pivot, rotate selected objects around it, or orient the selection to face the root." },
          { title: "Saved expansion", text: "Scene, Prefab, and Project folder expansion state is saved and restored." },
        ],
        layout: "features",
        sources: [{ label: "Explore Scene Tools", href: "https://github.com/Hubr1zz/UnityEditorTools/tree/main/SceneTools" }],
      },
    ];
  }

  if (project.id === "tactics-design") {
    const designRoot = "https://github.com/Hubr1zz/GameDesignVault/blob/master/%E8%AE%BE%E8%AE%A1%E6%96%87%E6%A1%A3";
    return [
      {
        id: "pitch-site",
        title: "A public face for Hunting in Darkness",
        description: "A standalone bilingual website turns the design document into a pitch that players and collaborators can read in minutes.",
        details: "Where the vault is written for design work, the site is written for first contact. It opens with the world's tone—oppressive, primitive, beautiful—then walks through the settlement, hunt, and showdown loop and the six core pillars, with small interactive demos for flip-to-act cards, draw-based hit resolution, monster decks, equipment keywords, event checks, and flaws that open new choices.",
        image: "/images/portfolio/tactics-website.webp",
        imageAlt: "Hunting in Darkness website homepage: a skull crowned by a butterfly above the game title",
        imageWidth: 1600,
        imageHeight: 900,
        href: "https://hubr1zz.github.io/HuntingInDarkness/",
        linkLabel: "Visit the website",
      },
      {
        id: "gameplay-overview",
        title: "The game on one page",
        description: "A one-page overview maps how a campaign plays, from the main loop to the combat idea, the progression approach, and the questions still open.",
        details: "The campaign sets the frame: each trip around the Settlement, Hunt, and Showdown loop returns the party to camp and moves the timeline forward one year. Flip-to-act cards replace drawing, permanent flaws can turn into strengths, and the open questions on map generation and content volume stay on the page beside the answers.",
        image: "/images/portfolio/tactics-gameplay-overview.webp",
        imageZh: "/images/portfolio/tactics-gameplay-overview-zh.webp",
        imageAlt: "One-page overview of Hunting in Darkness: the player flow, campaign contents, the Settlement, Hunt, and Showdown loop with expected shares, flip-card combat, progression through flaws, open questions, and five reference images",
        imageWidth: 2000,
        imageHeight: 1125,
      },
      {
        id: "game-design",
        title: "The game: from pillars to playable systems",
        description: "The design begins with the experience I want to protect, establishes the world and visual language, then moves from the three-phase loop into the mechanics that shape each decision.",
        bullets: [
          { title: "Pillars and art direction", text: "Difficulty, frequent risk, amplified lucky breaks, and accepting or overcoming weakness anchor the experience. The world is oppressive, primitive, and beautiful, mixing unsettling biological forms with cold environments and warm shafts of light." },
          { title: "The large-scale loop", text: "The Hunt creates preparation and uncertainty, the Showdown concentrates tactical decisions, and the Settlement turns consequences into inventions, relationships, losses, and the next expedition." },
          { title: "Tabletop tactility", text: "Cards, dice, and board-game-like physical interactions shape both mechanics and interface. Three-dimensional scenes support immersion, while bosses can bend the combat rhythm toward different tabletop structures." },
          { title: "Mechanics with emotional consequences", text: "Action order, inter-character effects, internalized traits, conditional events, equipment keywords, named hunters, and persistent camp memories turn restrictions and losses into new strategic possibilities." },
        ],
        layout: "features",
        diagram: "vault-loop",
        sources: [
          { label: "Pillars and design challenges", href: designRoot + "/Design%20Essentials%20%26%20Challenges.md" },
          { label: "World and art direction", href: designRoot + "/World%20settings%20%E4%B8%96%E7%95%8C%E8%A7%82%E8%AE%BE%E5%AE%9A.md" },
          { label: "Hunt phase", href: "https://github.com/Hubr1zz/GameDesignVault/tree/master/%E8%AE%BE%E8%AE%A1%E6%96%87%E6%A1%A3/%E7%8B%A9%E7%8C%8E%E9%98%B6%E6%AE%B5%20Hunt%20Phase" },
          { label: "Combat system", href: "https://github.com/Hubr1zz/GameDesignVault/tree/master/%E8%AE%BE%E8%AE%A1%E6%96%87%E6%A1%A3/%E5%86%B3%E6%88%98%E9%98%B6%E6%AE%B5%20Showdown%20Phase/%E6%88%98%E6%96%97%E7%B3%BB%E7%BB%9F%20Combat%20System" },
          { label: "Settlement phase", href: "https://github.com/Hubr1zz/GameDesignVault/tree/master/%E8%AE%BE%E8%AE%A1%E6%96%87%E6%A1%A3/%E8%90%A5%E5%9C%B0%E9%98%B6%E6%AE%B5%20Settlement%20Phase" },
        ],
      },
      {
        id: "vault-organization",
        title: "Six parts, one source of truth",
        description: "I divide the document repository into six primary areas so accepted rules, unfinished thinking, visual research, and concrete examples do not blur into one another.",
        bullets: [
          { title: "Inspiration library", text: "An inbox for ideas, mechanics, issues, UX notes, and unresolved questions before they become formal rules." },
          { title: "Art references", text: "Image references and visual material remain attached to the design reasoning they support." },
          { title: "Content design examples", text: "Monsters, events, narrative samples, map objects, and resource points test how formal systems behave in authored content." },
          { title: "Design documents", text: "Accepted and semi-formal material covers pillars, world setting, shared rules, and the Hunt, Showdown, and Settlement phases." },
          { title: "Terminology dictionary", text: "Each stable term has one definition and links back to its primary design location, reducing ambiguity across a growing document." },
          { title: "Other maintenance material", text: "Overview pages, history, backlog, Obsidian configuration, and agent-facing guidance keep the vault navigable and maintainable." },
        ],
        layout: "features",
        diagram: "vault-structure",
      },
      {
        id: "ai-workflow",
        title: "A Skills-driven AI maintenance workflow",
        description: "I designed a project Skill that lets AI assist with the vault without flattening tentative ideas into accepted design or losing the reasoning behind a change.",
        bullets: [
          { title: "Review before writing", text: "The workflow evaluates design goals, conflicts, player experience, and implementation impact before meaningful design changes enter the formal documents." },
          { title: "Route information by maturity", text: "Fresh ideas and issues enter the inspiration library; stable terms, concrete examples, and approved rules move to their dedicated homes." },
          { title: "Search and connect", text: "The agent reads nearby material first, finds related concepts, and maintains Obsidian links, lightweight metadata, and curated navigation." },
          { title: "Protect the source of truth", text: "The local vault remains authoritative. Conflicting copies are surfaced for review, while renames and accepted changes update obvious inbound links and maintenance records." },
        ],
        layout: "features",
        diagram: "vault-ai-flow",
        sources: [
          { label: "Vault maintenance Skill", href: "https://github.com/Hubr1zz/GameDesignVault/blob/master/Agent%E7%BB%B4%E6%8A%A4/SKILL.md" },
          { label: "Workspace map", href: "https://github.com/Hubr1zz/GameDesignVault/blob/master/Agent%E7%BB%B4%E6%8A%A4/workspace-map.md" },
        ],
      },
    ];
  }

  if (project.id === "fractal-shelter" && project.gallery) {
    return [
      {
        id: "essence",
        title: "A puzzle game played by moving the panels of a comic",
        description: "Fractal Shelter plays like a combat-free Metroidvania seen only through comic panels: the puzzles of Rusty Lake meet the exploration of Animal Well.",
        bullets: [
          { title: "Panels are space", text: "One 3D facility is seen through many cameras at once, and each camera is a comic panel." },
          { title: "Items are keys", text: "Pick something up and it is cut out of the scene as a panel you can drag anywhere." },
          { title: "Anomalies are rules", text: "There is no combat. Every entity obeys a hidden rule you can learn and exploit." },
        ],
        ...boardImage(project.gallery[1]),
      },
      {
        id: "mr-c",
        title: "Mr. C, a comic-book character pulled off the page",
        description: "The protagonist has a camera lens for a face; an anomaly pulled him out of his comic and into the Fractal Shelter, a facility that has already lost control.",
        details: "The Shelter collects anomalies—objects from other dimensions—and every room he escapes tells him a little more. His want is to leave the building and return to his own world, through the Reading Corner, Library, Audio Archive, and Collapsed Stacks. His need is to piece together what the Shelter really is and stay safe, through the first anomaly, the documents he finds, and the entities still to come. The two threads lead to two endings.",
        ...boardImage(project.gallery[2]),
      },
      {
        id: "one-world",
        title: "One world, many panels",
        description: "There is only one 3D world, and every panel is a live camera looking into it.",
        details: "Move once and Mr. C appears in every panel that can see him at the same time. The orange-framed panel is the basis panel: WASD follows its camera, so the controls always belong to one clear view. As the player explores, new panels open on the canvas, which is literally how the map grows.",
        ...boardImage(project.gallery[3]),
      },
      {
        id: "items-are-keys",
        title: "Items are keys",
        description: "Picking something up cuts it out of the scene, like cropping a photo, and it lands on the canvas as its own small panel.",
        details: "The cut follows four beats: select, tighten, lift, and land. The item panel can then be dragged onto an interactable in any panel, near or far. In the prototype, dropping the tape onto the gramophone starts the music—and something starts listening.",
        ...boardImage(project.gallery[4]),
      },
      {
        id: "gates",
        title: "Three kinds of gates",
        description: "As in a Metroidvania, rooms are locked, then unlocked, then revisited; the prototype builds the gates, while returning to old rooms with new knowledge, items, or cameras is planned for the full game.",
        bullets: [
          { title: "Knowledge gate", text: "A notice says the code hides in a red book. The keypad opens only once you know." },
          { title: "Ability gate", text: "A staff card or lift card becomes an item panel that opens doors you walked past long ago." },
          { title: "Perspective gate", text: "Unique to Fractal Shelter: some answers exist only in one camera, so a new panel can make an old room show something new." },
          { title: "Several answers", text: "Cross the creaky floor under a ringing phone, or while the Librarian is busy carrying the gramophone." },
        ],
        ...boardImage(project.gallery[5]),
      },
      {
        id: "levels",
        title: "Four playable levels",
        description: "The Gate II prototype has four playable levels, and the last two are each built around an anomaly.",
        href: "https://leon-zhou.itch.io/fractalshelterprototype",
        linkLabel: "Play the prototype in your browser",
        bullets: [
          { title: "Reading Corner", text: "The tutorial: move, discover panels, and cut out your first item." },
          { title: "Library", text: "Read the notice, find the red book from a close-up camera, open the lounge, and take the lift." },
          { title: "Audio Archive", text: "FS-L01, the Quiet Librarian, hears only sounds louder than 3, goes to the loudest, and carries its source away; with full hands it hears nothing. The gramophone is 4, the creaky floor 5, and the phone 8, so ringing the phone first lets Mr. C cross the floor while it is busy." },
          { title: "Collapsed Stacks", text: "FS-L02, the inverted vase, turns the room it sits in upside down. Moving it brings a ceiling door down to the floor." },
        ],
        ...boardImage(project.gallery[6]),
      },
      {
        id: "pipeline",
        title: "Rendered from one scene, not drawn by hand",
        description: "Every panel is rendered live from one 3D scene, so more rooms means more cameras, not more illustrations.",
        details: "The prototype is deliberately greybox: a room goes from greybox to camera render to a panel on the canvas without any hand-drawn page. It runs on Unity 6 and URP, with a render texture per panel refreshed on demand and custom editor tools for authoring. The concept art on the right shows the art direction we are heading toward.",
        ...boardImage(project.gallery[7]),
      },
      {
        id: "panel-anatomy",
        title: "How a panel is made",
        description: "A panel is assembled from four parts, and the editor tools we built let the team lay out panels, tune each camera with a live preview, and check camera areas on a top-down map of the level.",
        bullets: [
          { title: "PanelCamera", text: "A camera placed in the 3D scene, carrying its position and size on the canvas." },
          { title: "StoryPanel", text: "The panel on the canvas, which renders that camera into its own texture on demand." },
          { title: "Map canvas", text: "Zoom, pan, and reveal; it also picks the basis panel the controls follow." },
          { title: "Item panels", text: "Cut out of a panel and dragged onto any object in any panel." },
        ],
        ...boardImage(project.gallery[8]),
      },
      {
        id: "scope",
        title: "Scope, roadmap, and team",
        description: "Gate II is a playable prototype of a 20–40 minute game, made by a three-person core team that is now recruiting for production.",
        bullets: [
          { title: "Gate II prototype", text: "Four playable levels, eight items, and two anomalies; the Audio Archive alone is built from five panels." },
          { title: "Full release", text: "Three main areas, 40+ items, 30+ puzzles, and two endings." },
          { title: "Roadmap", text: "Pre-production in spring 2027, production in summer, alpha in fall, then beta and release across 2027–28." },
          { title: "Core team", text: "I direct the game and handle gameplay, technical design, and tools; Jeffery Hu leads engineering and Steven Zhang leads design." },
          { title: "Open roles", text: "Lead artist, 3D artist, level designer, sound designer, and producer." },
        ],
        ...boardImage(project.gallery[9]),
      },
      {
        id: "pitch-handbook",
        title: "Where it started: the Pitch Handbook",
        description: "Fractal Shelter first took shape as a five-page Pitch Handbook laid out in Figma, covering the game’s essence, mechanics and loop, team and scope, and timeline.",
        details: "The core was already there: a Metroidvania whose map is made of comic panels, items dragged onto panels to change a scene, anomalies that obey hidden rules, and stylized 3D-to-2D rendering. By Gate II, Mr. Camera had become Mr. C, panels were working as live cameras into one 3D world, and the target length had narrowed from 90–120 minutes with three endings to 20–40 minutes with two.",
        href: "/documents/fractal-shelter-pitch-handbook.pdf",
        linkLabel: "Download PDF (3.3 MB)",
        download: true,
        pages: [
          { src: "/images/portfolio/fractal-shelter-handbook-cover.webp", alt: "Pitch Handbook cover with the founding team’s roles", width: 1600, height: 2262, label: "Cover" },
          { src: "/images/portfolio/fractal-shelter-handbook-essence.webp", alt: "Game Essence page: Mr. Camera, the New Weird setting, the core experience, and target players", width: 1600, height: 2262, label: "Game Essence" },
          { src: "/images/portfolio/fractal-shelter-handbook-mechanics.webp", alt: "Mechanics & Loop page: dragging anomalies onto panels, panel exploration, the core loop, and art style", width: 1600, height: 2262, label: "Mechanics & Loop" },
          { src: "/images/portfolio/fractal-shelter-handbook-team.webp", alt: "Team & Scope page: a 25-person team plan, technology, marketing, scope goals, and the founding team", width: 1600, height: 2262, label: "Team & Scope" },
          { src: "/images/portfolio/fractal-shelter-handbook-timeline.webp", alt: "Timeline page: five milestones from pre-production in spring 2027 to final release in spring 2028", width: 1600, height: 2262, label: "Timeline" },
        ],
      },
    ];
  }

  if (project.id === "ariadne" && project.gallery) {
    return [
      {
        id: "record-maze",
        title: "A labyrinth inside a record",
        description: "We wanted the player to walk a maze inside a record and be surprised to find, at the end, that the whole maze is the record.",
        bullets: [
          { title: "Story", text: "The protagonist’s wife was a violinist. After she died of illness he could not let go, and kept listening to one piece she had written. The game shows scenes from their life, from the day they met to her death, to convey that he is trapped in this memory." },
          { title: "Core gameplay", text: "The scene is entirely white. Clicking strikes the floor with the needle and throws an ink-like splash; walls it touches appear, then fade after a while, so the player has to keep striking to move forward." },
        ],
        ...boardImage(project.gallery[1]),
      },
      {
        id: "second-surprise",
        title: "A second surprise: the noise is a song",
        description: "The idea still lacked a second surprise, so I proposed that walking plays sounds the player should not recognize as music, until the ending cutscene reveals that the noises they heard form one piece.",
        details: "To build the music in, I placed black dots on the floor that each play a note. In the ending cutscene, the record needle travels back along the path the player came by and draws a five-line staff that strings those dots together, turning them into notes on the staff. I chose a violin piece to fit the story and the classical feel of vinyl.",
        ...boardImage(project.gallery[2]),
      },
      {
        id: "strike-dots",
        title: "Iteration 1: the dots guided too strongly",
        description: "The first version added the music straight on top of the core gameplay.",
        bullets: [
          { title: "Approach", text: "Black dots sit on the floor, and the player strikes one to hear its note." },
          { title: "Problem", text: "The guidance was too strong. Players put too much attention on the dots I had placed and overlooked the maze scenes themselves." },
        ],
        ...boardImage(project.gallery[3]),
      },
      {
        id: "sound-ripple",
        title: "Iteration 2: players could not tell what was sounding",
        description: "The second version stopped asking players to aim at the dots.",
        bullets: [
          { title: "Approach", text: "Each strike sends out a ripple, and every dot the ripple covers plays its note." },
          { title: "What worked", text: "Players took the lead in exploring on their own." },
          { title: "Problem", text: "Players found it hard to realize that the dots were the ones making the sound." },
        ],
      },
      {
        id: "dot-response",
        title: "Iteration 3: the dot answers with a ripple and ink",
        description: "I kept adjusting until sight and sound pointed to the same place: the dot that is playing.",
        bullets: [
          { title: "Approach", text: "A dot that is triggered sends out its own water-ripple effect." },
          { title: "Ink moves to the dot", text: "Ink no longer comes from the player’s strike; it spreads from the dot when the dot plays." },
          { title: "Result", text: "Together with the sound, the two effects feel intuitive, so players quickly realize the dots are making the sound." },
          { title: "Keeping guidance light", text: "Dots stay invisible until a strike triggers them and the scene otherwise stays white, so players cannot see ahead where to go and must keep striking to inch forward." },
        ],
        ...boardImage(project.gallery[4]),
      },
      {
        id: "ink-performance",
        title: "Performance: keeping stacked ink fast",
        description: "Because every dot that plays now leaves its own ink, a busy stretch of the maze can stack many ink layers on the same surfaces.",
        bullets: [
          { title: "Problem", text: "Every pixel scanned the whole ink history, so rendering cost grew with each new layer." },
          { title: "Spatial index", text: "Ink layers are hashed into 8-metre cells, so each pixel only tests nearby ink, after conservative checks on range, spreading front and expiry." },
          { title: "Less repeated work", text: "Noise gradients are cached, expired layers are compacted in a single pass, and GPU buffers are reused, so unchanged ink is never re-uploaded." },
          { title: "Result", text: "With 128 overlapping layers, render-and-sync time fell 13–33% in three controlled 1280×720 views, while every layer kept its radius and fade." },
        ],
      },
    ];
  }

  if (project.id === "punch-in-rush" && project.gallery) {
    const explanations = [
      {
        title: "From combat study to morning commute",
        description: "The finished prototype reframes high-speed traversal as a race through a stylized city to arrive at work on time.",
        details: "The project originally targeted time-slowing combat and extreme mobility. I reduced the scope to the strongest component—the character controller—and used my daily commute as the theme. This made wall-running, wall-grabbing, route readability, and a clear time goal the center of the experience.",
      },
      {
        title: "Movement model and design principles",
        description: "Traversal is organized as a small state machine spanning grounded, airborne, wall-running, and wall-grabbing states.",
        details: "Each transition checks speed, facing, look direction, fall velocity, and the relationship between movement and wall normals. The levels follow two rules: the next destination should remain legible at speed, and optional rewards should not pull players too far away from the main flow.",
      },
      {
        title: "Level design through playtesting",
        description: "Two levels progressed from layout and whitebox to art pass, playtest, and targeted iteration.",
        details: "The opening level communicates a morning routine before introducing traversal. The second level expands into a vertical city with moving buses, elevators, and wall-grab sequences. Playtest feedback drove changes to choke points, platform spacing, landing readability, and the visual treatment of valid surfaces.",
      },
      {
        title: "Controller and rendering experiments",
        description: "The controller prototype was isolated in a test scene before being validated by multiple players and integrated into production levels.",
        details: "Velocity updates use vector projections and state-specific formulas with explicit edge-case checks. I also studied ray-marched volumetric clouds and a Blender-baked wall-unfold animation; the latter was removed after testing because it conflicted with the final skybox and did not improve the experience.",
      },
    ];
    return project.gallery.map((image, index) => ({ id: `punch-${index}`, ...explanations[index], ...boardImage(image) }));
  }

  if (project.id === "card-dice-hunt-prototype" && project.gallery) {
    const explanations = [
      {
        title: "Playable tactical slice",
        description: "A one-week prototype validates the core feel of a larger tactical card-RPG before the full design is committed to production.",
        details: "The prototype focuses on two connected phases: prepare while hunting, then survive a showdown. It creates a fast feedback loop for checking whether the design is understandable, playable, and worth iterating through direct player feedback.",
      },
      {
        title: "KDM-inspired structure",
        description: "The design adapts the preparation, risk, and lasting consequence of Kingdom Death: Monster into a compact digital format.",
        details: "Players explore a hostile world, collect resources, craft, develop characters, and face dangerous monsters. The current document is maintained as an evolving design rather than a fixed pitch: ideas move into prototypes so combat rhythm, resource pressure, and game feel can be tested early.",
      },
      {
        title: "Cards, dice, and calculated uncertainty",
        description: "Random outcomes are constrained by preparation so lucky rolls feel exciting without removing strategic control.",
        details: "Food Stock sustains the hunt, Target Tokens advance toward the showdown, Preparedness absorbs risk, and Wounds define failure. During combat, limited Energy is spent on attack, dodge, or rest. Event probabilities and expected resource changes were modeled in spreadsheets, then adjusted through playtesting.",
      },
      {
        title: "Data-driven production pipeline",
        description: "Unity authoring tools keep card events, outcomes, animation flow, and presentation easy to revise as the design changes.",
        details: "Odin Serializer powers an event configuration tool, while DOTween and UniTask coordinate card animation and game flow. The monochrome comic direction was developed with generative image tools and refined in Photoshop to keep line weight, shadow, and atmosphere consistent.",
      },
    ];
    return project.gallery.map((image, index) => ({ id: `hunt-${index}`, ...explanations[index], ...boardImage(image) }));
  }

  if (project.id === "outlaws-dead-end" && project.gallery) {
    const explanations = [
      {
        title: "Loop as movement constraint",
        description: "Every level gives the outlaw a preset action loop; the player cannot steer directly and must instead reshape the route.",
        details: "Jump pads displace the character while blocker boxes cancel one attempted grid entry. By placing those components at the correct moments, players transform an otherwise repeating sequence into a path that reaches the destination.",
      },
      {
        title: "Puzzle system and level editor",
        description: "Thirteen levels are stored as ScriptableObjects and authored through a custom in-editor grid tool.",
        details: "The editor made it practical to paint cells, place puzzle components, change the action loop, and tune level properties during the jam. Separating level data from scene setup let the team iterate quickly without rebuilding the world by hand.",
      },
      {
        title: "Game-jam team pipeline",
        description: "As team lead, programmer, and designer, I organized seven contributors around clear design, art, and technical responsibilities.",
        details: "Designers discussed puzzles in Figma, requirements and levels were tracked in shared spreadsheets, and artists delivered 2D and 3D assets against explicit briefs. A technical artist worked directly in Unity with me while the level-editing tools kept content integration consistent.",
      },
    ];
    return project.gallery.map((image, index) => ({ id: `outlaws-${index}`, ...explanations[index], ...boardImage(image) }));
  }

  if (project.id === "alive" && project.gallery) {
    const explanations = [
      {
        title: "Everything is Alive",
        description: "Cards behave like living objects: they consume resources, produce outcomes, and ask the player to feed and raise an unstable little economy.",
        details: "The theme becomes the mechanic rather than a surface treatment. Money bags, computers, livestock, and the player character all participate in the same playful ecosystem, making the board feel busy, reactive, and slightly absurd.",
      },
      {
        title: "Emergent card relationships",
        description: "Dragging one card onto another produces weighted outcomes that model work, investment, and social behavior.",
        details: "For example, investing a Coin in an Indie Game may produce profit, public opinion, or nothing. Each card’s input, output, amount, and probability are configured as ScriptableObjects, allowing new relationships to be authored without changing the core interaction code.",
      },
      {
        title: "Leadership and delivery",
        description: "I led communication and asset coordination, translating game needs into a shared production list for the art team.",
        details: "Asset descriptions were tracked in a spreadsheet and delivered through the team’s communication channel. The finished project received a 500-yuan prize, which I divided across the group—a small but meaningful conclusion to the team’s work.",
      },
    ];
    return project.gallery.map((image, index) => ({ id: `alive-${index}`, ...explanations[index], ...boardImage(image) }));
  }

  if (project.id === "top-hotpot" && project.gallery) {
    const explanations = [
      {
        title: "A hotpot rebuilt for VR",
        description: "Players place raw ingredients into the broth, retrieve them when cooked, and learn each ingredient’s timing and overcook tolerance through direct interaction.",
        details: "The project revisits an earlier 2D experimental design in a spatial format. Hiding food beneath the soup combines timing with searching, while slow drifting makes the uncertainty feel natural instead of arbitrary.",
      },
      {
        title: "Cooking state and boiling motion",
        description: "Ingredient behavior is driven by data, elapsed cooking time, and a lightweight approximation of movement in boiling water.",
        details: "Food objects read their cooking information from a data table. A constant buoyancy force and periodic randomized impulses keep them moving after release, and material color interpolates across cooking thresholds to provide readable state feedback.",
      },
      {
        title: "Water, steam, bubbles, and food assets",
        description: "The presentation combines a tiled liquid material with particle systems for steam and bubbles.",
        details: "Polar-coordinate tiling and a normal map help the plane read as disturbed hotpot broth. Most ingredients and tableware were modeled in Blender, keeping the stylized asset language consistent across the VR scene.",
      },
    ];
    return project.gallery.map((image, index) => ({ id: `hotpot-${index}`, ...explanations[index], ...boardImage(image) }));
  }

  if (project.id === "procedural-motion") {
    return [
      {
        id: "locomotion-capture",
        title: "A movement target becomes a coordinated body plan",
        description: "In one sentence: the prototype predicts where the body wants to move, searches a safe foothold for each leg, then schedules those legs out of phase so the creature remains readable and supported.",
        details: "The controller combines a desired travel direction, a predicted body target, current foot anchors, and Cinemachine camera feedback. Locomotion is not a canned animation layered over movement—the visible pose is continuously reconstructed from environment queries and the support points that succeeded.",
        image: project.image,
        imageAlt: project.imageAlt,
        imageWidth: project.imageWidth,
        imageHeight: project.imageHeight,
      },
      {
        id: "foothold-search",
        title: "Foothold search prefers a valid answer over forced motion",
        description: "A sphere cast proposes a landing region, while a fixed raycast verifies that the path and surface are usable around nearby obstacles.",
        details: "When the preferred location fails, the search rotates through alternate angles rather than snapping the foot into blocked geometry. If every candidate fails, the movement request stops; preserving a stable pose is treated as more important than pretending the requested motion succeeded.",
        diagram: "locomotion-search",
      },
      {
        id: "gait-phasing",
        title: "Phase offsets prevent every leg from stepping together",
        description: "Each leg receives a different point in the gait cycle, distributing support and motion across time.",
        details: "A leg only releases its current anchor when its phase and distance threshold allow a new step. Offsetting those phases avoids the mechanical look and instability of simultaneous motion while keeping the rule set independent of one authored animation clip.",
        diagram: "locomotion-gait",
      },
      {
        id: "body-stability",
        title: "The body follows support, prediction, and failure state",
        description: "Body position interpolates between the average planted feet and a predicted movement target instead of following the input vector directly.",
        bullets: [
          { title: "Support average", text: "Planted foot positions provide a stable reference for where the body is currently supported." },
          { title: "Movement prediction", text: "The desired direction biases the body forward so the pose anticipates travel instead of lagging behind every step." },
          { title: "Failure behaviour", text: "When no valid foothold exists, locomotion stops rather than stretching a leg through an obstacle or creating an unstable body pose." },
        ],
        layout: "features",
        diagram: "locomotion-gait",
      },
    ];
  }

  // The hub page lists the studies in app/rendering-projects-data.ts instead of chapters.
  if (project.id === "rendering-studies")
    return [];

  if (project.gallery) return project.gallery.map((image, index) => ({ id: `image-${index}`, title: image.alt, description: image.alt, ...boardImage(image) }));
  if (project.image) return [{ id: "image-0", title: project.imageAlt ?? project.title, description: project.imageAlt ?? "", image: project.image, imageAlt: project.imageAlt ?? project.title, imageWidth: project.imageWidth, imageHeight: project.imageHeight }];
  return [{ id: "system-visual", title: project.eyebrow, description: project.description, details: project.details, visual: true }];
}
