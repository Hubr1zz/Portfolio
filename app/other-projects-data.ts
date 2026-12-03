export const sideProjectCategories = [
  { id: "all", label: "sideProjects.category.all" },
  { id: "effects", label: "sideProjects.category.effects" },
  { id: "tools", label: "sideProjects.category.tools" },
  { id: "apps", label: "sideProjects.category.apps" },
] as const;

export type SideProjectCategory = typeof sideProjectCategories[number]["id"];
export type SideProjectMedia = { id: string; kind: "image" | "video"; src: string; label: string; alt: string; poster?: string };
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
    id: "stylized-grass",
    title: "Stylized Grass",
    category: "effects",
    tags: ["Blender", "Shader Graph"],
    description: "A lawn authored with Blender Geometry Nodes and baked normals, then rebuilt in Unity Shader Graph with vertex animation for wind.",
    media: [
      { id: "runtime", kind: "image", src: "/images/tech-05.webp", label: "Unity runtime", alt: "Stylized animated grass in Unity" },
      { id: "source", kind: "image", src: "/images/tech-01.webp", label: "Blender source", alt: "Grass geometry authored with Blender geometry nodes" },
    ],
  },
  {
    id: "depth-water",
    title: "Depth-Based Water",
    category: "effects",
    tags: ["Shader Graph", "Depth Buffer"],
    description: "A water shader that compares the surface with scene depth to shape the shoreline and reconstructs world position so caustics stay fixed in the world as the camera moves.",
    media: [
      { id: "water", kind: "image", src: "/images/tech-04.webp", label: "Water", alt: "Depth-based stylized water shader" },
    ],
  },
  {
    id: "desert-wind",
    title: "Desert Wind",
    category: "effects",
    tags: ["HLSL", "Blender"],
    description: "A Journey-inspired desert in three layers: Blender dunes for the silhouette, HLSL vertex motion on the surface, and sparse particles that show the wind.",
    media: [
      { id: "desert", kind: "image", src: "/images/tech-06.webp", label: "Desert", alt: "Warm stylized desert rendering study" },
    ],
  },
];
