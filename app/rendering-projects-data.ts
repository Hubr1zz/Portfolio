export type RenderingClip = { src: string; poster: string; width: number; height: number; alt: string };
// `version` ("v1", "v2", …) is a label, not copy, so it is deliberately not a translatable field name.
export type RenderingVersion = { id: string; version: string; title: string; description: string; bullets: { title: string; text: string }[]; clip: RenderingClip };
export type RenderingNote = { id: string; title: string; text: string };
export type RenderingProject = { id: string; index: string; title: string; eyebrow: string; year: string; description: string; details: string; tags: string[]; cover: RenderingClip; versions: RenderingVersion[]; notes: RenderingNote[] };

function marshClip(version: string, alt: string): RenderingClip {
  return { src: `/videos/marsh-water/${version}.mp4`, poster: `/images/marsh-water/${version}.webp`, width: 1920, height: 1080, alt };
}

export const renderingProjects: RenderingProject[] = [
  {
    id: "marsh-water",
    index: "01",
    title: "Pixel Marsh Water",
    eyebrow: "Water shader for a top-down pixel-art game",
    year: "2026",
    description: "Pond water for a top-down pixel-art game in development, built in five versions: from flat colour to depth, reflections, floating plants and wave-driven highlights.",
    details: "Every effect is generated procedurally in Unity URP shaders and stays on the art-pixel grid: 32 pixels per tile, hard pixel edges, no smooth gradients. Each version was recorded from the same camera at a fixed frame rate, so the clips compare one to one.",
    tags: ["HLSL", "Unity URP", "Pixel art", "ScriptableObjects"],
    cover: marshClip("v5", "Marsh water at 18:00 with sunlight glinting off the waves between reed banks"),
    versions: [
      {
        id: "v1",
        version: "v1",
        title: "Opaque base",
        description: "The starting point: water tiles are flat-filled with the terrain layer's two water colours, with no depth and no transparency.",
        bullets: [
          { title: "Terrain cells", text: "Tile terrain is stored as a one-byte-per-cell texture that the shader point-samples, so water is simply one more terrain index." },
          { title: "Shore distance field", text: "A two-pass chamfer distance gives every cell a signed distance to the shoreline; later versions derive reed banks and water depth from it." },
        ],
        clip: marshClip("v1", "Opaque dark-green pond water flat-filled in two tones between dry reed banks"),
      },
      {
        id: "v2",
        version: "v2",
        title: "Depth and clarity",
        description: "Depth is estimated from distance to the shore plus low-frequency noise, then looked up on a depth gradient that also sets how much of the pond bed shows through.",
        bullets: [
          { title: "Baked gradient", text: "The depth gradient is edited as a Unity Gradient and baked into a 256×1 ramp texture; its alpha channel stores how visible the pond bed is." },
          { title: "Bands and dither", text: "Depth is quantised into bands with 2×2 ordered dithering between them, giving pixel-art colour blocks instead of a smooth fade." },
          { title: "Pond bed", text: "Silt patches and sunken leaves on the bed shift with the ripples, which reads as refraction." },
        ],
        clip: marshClip("v2", "Pond water shading from clear shallows to dark depths, with silt and sunken leaves visible near the shore"),
      },
      {
        id: "v3",
        version: "v3",
        title: "Glints and reflections",
        description: "Small glints drift with the wind, and reeds and objects on the bank are mirrored into the open water.",
        bullets: [
          { title: "Glints", text: "One-pixel-high dashes drift downwind and flicker; they thicken towards the sun's mirror direction and also gather under lamps." },
          { title: "Statistical density", text: "Instead of a per-pixel wave normal, glint density is the share of wave facets that would reflect light into the camera: a Gaussian over the tilt of the half vector." },
          { title: "Reflections", text: "Reeds and objects flip about their base line, fade with height above the ground, take on the water tint and sway row by row with the ripples." },
        ],
        clip: marshClip("v3", "Marsh water with drifting glints and reflections of the reeds, trees and a utility pole"),
      },
      {
        id: "v4",
        version: "v4",
        title: "Duckweed and water lilies",
        description: "Floating plants are generated in the shader: duckweed scattered in noise patches, and clustered lily pads that sit above the reflections.",
        bullets: [
          { title: "Duckweed", text: "Dots are scattered per pixel inside FBM noise patches and thin out towards the edges, with a few strays outside." },
          { title: "Lily pads", text: "A scatter grid places at most one notched ellipse per cell, with a lit edge, a shadowed edge, a one-pixel cast shadow and the occasional flower." },
          { title: "Open-water test", text: "Reflections and the reed overlay call one shared open-water test, so leaves always cover the reflections beneath them." },
        ],
        clip: marshClip("v4", "Marsh water covered in patches of duckweed and clusters of lily pads"),
      },
      {
        id: "v5",
        version: "v5",
        title: "Wave-driven specular highlights",
        description: "Eight summed sine waves give the surface a real normal, so sunlight and lamplight now reflect off the waves themselves, shown here at 18:00.",
        bullets: [
          { title: "Wave normals", text: "Eight sine waves with scattered directions and falling wavelengths are summed, and noise warping breaks up the crests." },
          { title: "Quantised specular", text: "Specular reflection is computed for the sun and for every lamp from a virtual viewpoint, and its brightness is quantised to two levels to keep hard pixel edges." },
          { title: "Occlusion", text: "Sun highlights are blocked by cloud and object shadows and culled behind reeds by their transmittance; the old random dashes remain as a faint, sky-tinted sheen." },
        ],
        clip: marshClip("v5", "Marsh water at 18:00 with sunlight reflecting off the wave crests in a bright band"),
      },
    ],
    notes: [
      { id: "no-parallax", title: "No parallax", text: "The camera uses an orthographic oblique projection, so all view rays are parallel; parallax would only slide the whole pond bed sideways without reading as depth. Depth is carried by colour bands and bed visibility instead." },
      { id: "pixel-grid", title: "Shaded on the art-pixel grid", text: "Every procedural effect first snaps coordinates to the 32-pixels-per-tile art grid and draws random values from an integer PCG hash, so each pixel is stable from frame to frame." },
      { id: "view-direction", title: "One view direction", text: "Depth is compressed on screen by a factor s while height is not, so the view direction is normalize(0, −1, s); the mirror point it yields lands exactly where the sprite reflections are drawn." },
      { id: "shared-data", title: "One data set, two consumers", text: "Terrain data is written both to the ground renderer's MaterialPropertyBlock and to shader globals, so reeds, reflections and objects read exactly what the ground draws." },
      { id: "config-assets", title: "Style as config assets", text: "Water and grass styles are ScriptableObjects, one per tile type; their gradients bake into ramp textures and every edit republishes at once, so changes show up directly in the scene." },
      { id: "cheap-rejection", title: "Cheap rejection first", text: "Expensive searches sit in nested ifs because FXC does not guarantee short-circuit &&, and every effect rejects pixels with a conservative bound before computing anything exactly." },
    ],
  },
];

export function getRenderingProject(id: string) {
  return renderingProjects.find((project) => project.id === id);
}
