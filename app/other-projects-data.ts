export const sideProjectCategories = [
  { id: "all", label: "sideProjects.category.all" },
  { id: "tools", label: "sideProjects.category.tools" },
  { id: "apps", label: "sideProjects.category.apps" },
] as const;

export type SideProjectCategory = typeof sideProjectCategories[number]["id"];
// A "compare" item layers `before` over `src` with a draggable divider.
export type SideProjectMedia = { id: string; src: string; label: string; alt: string } & ({ kind: "image" } | { kind: "video"; poster?: string } | { kind: "compare"; before: string });
export type SideProject = { id: string; title: string; category: Exclude<SideProjectCategory, "all">; description: string; tags: string[]; media: [SideProjectMedia, ...SideProjectMedia[]] };

export const sideProjects: SideProject[] = [
  {
    id: "unity-market-watch",
    title: "Market Watch, Undercover",
    category: "tools",
    tags: ["Unity"],
    description: "An A-share market viewer inside Unity, with candlestick charts and indicators. One switch disguises it as the Unity Profiler.",
    media: [
      { id: "profiler", kind: "image", src: "/images/other-projects/unity-market-watch-profiler.webp", label: "Profiler disguise", alt: "A-share market data disguised as CPU usage and GC allocation in the Unity Profiler" },
      { id: "chart", kind: "image", src: "/images/other-projects/unity-market-watch-chart.webp", label: "Market view", alt: "Unity market viewer displaying A-share candlesticks, moving averages, volume, MACD, and KDJ" },
      { id: "demo", kind: "video", src: "/videos/unity-market-watch.mp4", label: "Watch demo", alt: "A 32-second demonstration of the Unity market viewer and Profiler disguise", poster: "/images/other-projects/unity-market-watch-profiler.webp" },
    ],
  },
  {
    id: "refbox",
    title: "RefBox",
    category: "tools",
    tags: ["Cloudflare", "React"],
    description: "A personal art-reference library on Cloudflare Workers, modeled on Eagle: tags, folders, and search by color. An iPhone shortcut saves images from any app in one tap.",
    media: [
      { id: "library", kind: "image", src: "/images/other-projects/refbox-library.webp", label: "Library", alt: "RefBox library with a masonry grid of reference images, folders and tags in the sidebar, and the selected image's palette, rating, and tags in the inspector" },
      { id: "color", kind: "image", src: "/images/other-projects/refbox-color-search.webp", label: "Color search", alt: "RefBox filtered to the images that share a red picked from a cover's palette" },
      { id: "viewer", kind: "image", src: "/images/other-projects/refbox-viewer.webp", label: "Viewer", alt: "RefBox full-size viewer with zoom level, fit and 1:1 controls, and arrows to step through the library" },
    ],
  },
  {
    id: "holdem-trainer",
    title: "Hold’em Trainer",
    category: "apps",
    tags: ["JavaScript", "Node.js"],
    description: "A local Texas Hold’em trainer: 13 drill modules generated from real deals, tables against AI opponents in eight styles, and a review that scores every decision by estimated EV.",
    media: [
      { id: "table", kind: "image", src: "/images/other-projects/holdem-trainer-table.webp", label: "Table", alt: "Hold’em Trainer table on the flop, with eight seats around the felt, the player's ace-queen at the bottom, and pot odds, required equity, and SPR beside the fold, call, and raise buttons" },
      { id: "drill", kind: "image", src: "/images/other-projects/holdem-trainer-drill.webp", label: "Drill", alt: "A pot-odds drill on counting outs, showing the cards, the wrong answer marked, and an explanation that lists all 15 outs" },
      { id: "review", kind: "image", src: "/images/other-projects/holdem-trainer-review.webp", label: "Review", alt: "Hand review of a flop bet comparing the estimated EV of checking and four bet sizes, with the opponents' likely holdings below" },
    ],
  },
  {
    id: "comfy-style-lora",
    title: "Concept Art Style LoRA",
    category: "tools",
    tags: ["ComfyUI", "LoRA"],
    description: "A ComfyUI pipeline that keeps one painting language across subjects. I trained a style LoRA for Flux3 Klein, which only began to learn once its training timesteps were shifted to match inference, then built a two-pass workflow from official nodes that turns a grey-block sketch into a finished concept in about 10 seconds. Trained on published reference paintings for personal study only, not for commercial use.",
    media: [
      { id: "sketch", kind: "compare", src: "/images/other-projects/comfy-style-lora-bridge-result.webp", before: "/images/other-projects/comfy-style-lora-bridge-sketch.webp", label: "Sketch → concept", alt: "The grey-block sketch of a bridge between two cliffs layered over the painted concept generated from it, with the piers and cliff edges in the same places" },
      { id: "line-sketch", kind: "compare", src: "/images/other-projects/comfy-style-lora-tower-result.webp", before: "/images/other-projects/comfy-style-lora-tower-sketch.webp", label: "Line sketch", alt: "A rough line sketch of a tower on a sea cliff layered over the painted concept of a ruined round tower generated from it, with the horizon at the same height" },
      { id: "training", kind: "image", src: "/images/other-projects/comfy-style-lora-training.webp", label: "Training", alt: "Training previews of a ruined clock tower, an ice-field station and a dragon-bone bridge made with the same prompts: photoreal renders at step 0 on the top row, painted concepts at step 4000 on the bottom row" },
    ],
  },
];
