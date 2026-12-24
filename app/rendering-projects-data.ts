import type { SideProject } from "./other-projects-data";

// `slowRate` adds a slow-motion button that plays the clip at this rate; record at 30 fps ÷ rate or more so it stays smooth.
export type RenderingClip = { src: string; poster: string; width: number; height: number; alt: string; slowRate?: number };
// `version` ("v1", "v2", …) is a label, not copy, so it is deliberately not a translatable field name.
export type RenderingVersion = { id: string; version: string; title: string; description: string; bullets: { title: string; text: string }[]; clip: RenderingClip };
export type RenderingNote = { id: string; title: string; text: string };
export type RenderingImage = { src: string; width: number; height: number; alt: string };
// One picture or clip of a chapter's comparison; the chapter opens on `initialState`.
export type RenderingState = { id: string; label: string; image?: RenderingImage; clip?: RenderingClip };
export type RenderingChapter = { id: string; title: string; description: string; details: string; bullets: { title: string; text: string }[]; initialState: string; states: RenderingState[] };
// A study either follows one effect through its versions (`versions` and `notes`) or takes it apart effect by effect (`chapters`).
export type RenderingProject = { id: string; index: string; title: string; eyebrow: string; year: string; description: string; details: string; tags: string[]; cover: RenderingClip; versions?: RenderingVersion[]; notes?: RenderingNote[]; chapters?: RenderingChapter[] };

function marshClip(version: string, alt: string): RenderingClip {
  return { src: `/videos/marsh-water/${version}.mp4`, poster: `/images/marsh-water/${version}.webp`, width: 1920, height: 1080, alt };
}

function grassImage(name: string, alt: string): RenderingImage {
  return { src: `/images/grass-field/${name}.webp`, width: 1600, height: 900, alt };
}

function grassClip(name: string, alt: string): RenderingClip {
  return { src: `/videos/grass-field/${name}.mp4`, poster: `/images/grass-field/${name}.webp`, width: 1600, height: 900, alt };
}

function inkImage(name: string, alt: string): RenderingImage {
  return { src: `/images/ink-speed-lines/${name}.webp`, width: 1600, height: 900, alt };
}

function inkClip(name: string, slowRate: number, alt: string): RenderingClip {
  return { src: `/videos/ink-speed-lines/${name}.mp4`, poster: `/images/ink-speed-lines/${name}.webp`, width: 1600, height: 900, alt, slowRate };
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
  {
    id: "grass-field",
    index: "02",
    title: "Wind-Swept Grass Field",
    eyebrow: "Real-time stylized grass in Unity URP",
    year: "2026",
    description: "A stylized meadow in Unity URP, taken apart effect by effect: how the blades are placed, bent by gusts, coloured in shade and lit along the edge of a shadow.",
    details: "Compute shaders write the whole field into textures around the camera and then grow individual blades from them. Unless a chapter says otherwise, its pictures share one camera and one frozen moment, so the only thing that changes between them is the effect being explained.",
    tags: ["HLSL", "Unity URP", "Compute shaders", "Procedural animation"],
    cover: grassClip("cover", "A gust crossing a sunlit green meadow, flattening the grass into bright bands between blue-green shadows"),
    chapters: [
      {
        id: "pipeline",
        title: "Fields first, blades second",
        description: "A meadow has to read as one moving mass from afar and as separate blades up close.",
        details: "A compute shader first writes the field into textures: height, lean, how much grass the sunlight has to pass through, terrain slope and shadow depth. A second pass reads them and places the blades one by one. A floor mesh painted from the same textures fills whatever the blades do not cover.",
        bullets: [
          { title: "One source of truth", text: "Blades and floor read the same textures, so they agree on where every tuft, gust and shadow is, and the switch from one to the other in the distance stays quiet." },
          { title: "Fixed to the world", text: "Each 3.5 cm cell of the ground holds at most one blade. Its position and random values depend only on the cell's coordinates, so the grass does not swim as the camera moves." },
          { title: "A floor that hides itself", text: "Near the camera the floor sits at a quarter of the grass height, out of sight between the blades. Further out it rises to full height and takes over." },
        ],
        initialState: "full",
        states: [
          { id: "fields", label: "Fields: height, lean, shadow", image: grassImage("fields", "Three top-down maps side by side: rounded tufts in the height map, wind streaks in the lean map and a few narrow strokes in the shadow depth map") },
          { id: "floor", label: "Floor only", image: grassImage("floor", "The painted floor without any blades, with a cube and a sphere casting shadows on it") },
          { id: "near", label: "Plus near blades", image: grassImage("near-blades", "Blades in the foreground, with the bare floor still visible behind them") },
          { id: "full", label: "Plus far blades", image: grassImage("full-scene", "The finished meadow around a cube and a sphere, with blades reaching into the distance") },
        ],
      },
      {
        id: "distance",
        title: "Fewer blades, same cover",
        description: "Full density all the way out draws far more blades than the eye can tell apart, but simply removing some leaves the distance thin and patchy.",
        details: "Density is full within 7 m of the camera, then falls in proportion to distance and fades out by 30 m. The blades that remain grow wider as the density drops (half width ÷ density^0.8) and never get thinner than about one pixel.",
        bullets: [
          { title: "Half the blades", text: "In this telephoto view the blade count drops from 125,733 to 63,414. These are numbers read back from the GPU draw arguments, not a frame-time measurement." },
          { title: "Not fully compensated", text: "An exponent of 1 would keep the total width constant. 0.8 gives up a little cover so that distant blades stay slender instead of turning into ribbons." },
          { title: "No popping", text: "A blade that has only just qualified starts at zero length and grows as the camera comes closer." },
        ],
        initialState: "widened",
        states: [
          { id: "full", label: "Full density", image: grassImage("distance-full-density", "Telephoto view of the meadow at full density, evenly covered into the distance") },
          { id: "thinned", label: "Thinned only", image: grassImage("distance-thinned", "The same view with fewer blades of unchanged width: the distance looks thin and scratchy") },
          { id: "widened", label: "Thinned and widened", image: grassImage("distance-widened", "The same view with fewer but wider blades: the cover looks full again") },
        ],
      },
      {
        id: "blade-arc",
        title: "Blades bend, they do not stretch",
        description: "Pushing the tips sideways is the usual shortcut for wind, but it makes every blade longer the harder it blows, and the field starts to look like rubber.",
        details: "Each blade is an arc of constant curvature with a fixed length. Wind only adds to its bend angle, so a stronger gust brings the tip down as well as over.",
        bullets: [
          { title: "What makes up the bend", text: "The blade's own resting curve, the wind strength times the lean of the field, and a small flutter, capped at 2.2 radians." },
          { title: "Turned three quarters to the camera", text: "Blades that always face the camera look uniform, and blades that never do vanish edge-on. Mixing 75% camera with 25% of the blade's own direction avoids both." },
          { title: "Segments by distance", text: "Near blades are built from seven segments so the arc looks smooth. Far blades use three, because the curve is no longer visible there." },
          { title: "About the comparison", text: "The stretched version was written only for this comparison and is not part of the project." },
        ],
        initialState: "bent",
        states: [
          { id: "calm", label: "No wind", image: grassImage("arc-calm", "Upright grass in still air") },
          { id: "sheared", label: "Tips pushed sideways", image: grassImage("arc-sheared", "The same grass with its tips pushed sideways: the blades are stretched into long straight streaks") },
          { id: "bent", label: "Bent along an arc", image: grassImage("arc-bent", "The same grass bent along arcs: the blades lean over and keep their length") },
        ],
      },
      {
        id: "gusts",
        title: "Gusts hit fast and let go slowly",
        description: "Grass driven by sine waves swings like a pendulum. Real gusts are uneven: long lulls, sudden hits, then a slow recovery.",
        details: "Three octaves of noise, with amplitudes that follow the −5/3 turbulence spectrum, are put through an exponential, which makes calm common and strong gusts rare and sharp. The pattern travels with the wind, and the grass answers it like a damped spring that swings past its resting pose.",
        bullets: [
          { title: "Fast down, slow up", text: "The load on the grass is the strongest of four recent moments, each faded by its age. A new gust acts at once and an old one lets go gradually." },
          { title: "Rebound without stored state", text: "The spring is evaluated directly as a weighted sum of 16 past wind samples. Nothing carries over between frames, so any moment can be computed on its own." },
          { title: "A limit on strength", text: "Load is mapped through load ÷ (1 + load), so even a rare extreme gust flattens the grass without folding it." },
          { title: "About the comparison", text: "The even breeze sets gustiness and rebound to zero. The separate arc-shaped gust patches that cross the field stay on in both clips." },
        ],
        initialState: "gusts",
        states: [
          { id: "even", label: "Even breeze", clip: grassClip("even-breeze", "Backlit grass leaning steadily in an even breeze") },
          { id: "gusts", label: "Gusts and rebound", clip: grassClip("gusts", "The same grass pressed down by passing gusts and springing back after them") },
        ],
      },
      {
        id: "palette",
        title: "Shadows with a colour of their own",
        description: "Multiplying green by a shadow gives a dull, almost black green, and the scene loses its fresh, airy look.",
        details: "Colour is looked up in a ramp texture with two rows, one for light and one for shade. A shadow moves the lookup along the ramp and blends towards the shade row, which has its own blue-green steps, instead of scaling the brightness down.",
        bullets: [
          { title: "Shade keeps its detail", text: "The shade row still runs from dark to light, so single blades and wind streaks stay readable inside a shadow." },
          { title: "Colours picked, not derived", text: "Both rows are lists of colour steps with their own widths, and one hardness value sets how sharply neighbouring steps meet." },
          { title: "About the comparison", text: "The darkened version fills the shade row with the lit colours at 25% brightness." },
        ],
        initialState: "cool",
        states: [
          { id: "darkened", label: "Darkened green", image: grassImage("palette-darkened", "The meadow with shadows that are a darkened version of the lit green, almost black next to the cube") },
          { id: "cool", label: "Own shade colours", image: grassImage("full-scene", "The same meadow with blue-green shadows in which the blades remain visible") },
        ],
      },
      {
        id: "slope-shadow",
        title: "Shadows that know how tall the grass is",
        description: "A hill throws shade across the next slope. If that shade is a flat mask on the ground, blades tall enough to rise out of it stay dark too, and the shadow looks painted on.",
        details: "The texture stores how deep a point lies below the edge of the shadow, not how dark it is. Every pixel of a blade subtracts its own height above the canopy, so the tips that reach past the edge catch the sun.",
        bullets: [
          { title: "Why depth", text: "A depth can be compared with any height later on. A stored brightness has already lost the information about how far away the light is." },
          { title: "Lit, not just less dark", text: "Where a tip reaches the sun it also loses the shading of the slope that faces away and takes the lit colours, so it reads as sunlight." },
          { title: "About the comparison", text: "Cloud shadows are off in all three pictures. The last one shows the scene as it is, including the extra reach explained in the next chapter." },
        ],
        initialState: "tips",
        states: [
          { id: "none", label: "No slope shadow", image: grassImage("slope-no-shadow", "Rolling grass with no shadow behind the hills") },
          { id: "flat", label: "Flat shadow", image: grassImage("slope-flat-shadow", "The same hills with an evenly dark hollow behind the ridge") },
          { id: "tips", label: "Lit tips", image: grassImage("slope-lit-tips", "The same hollow with sunlit blade tips rising out of the shadow") },
        ],
      },
      {
        id: "sun-reach",
        title: "Pretending to be taller",
        description: "Few blades are tall enough to clear a shadow, so the effect is easy to miss. Growing them for real would change the silhouette of the whole field.",
        details: "Only the shadow test treats a blade as taller than it is. The extra height is its real height × strength × r², where r is a random number per blade, and it is applied towards the tip.",
        bullets: [
          { title: "Why r²", text: "Squaring pushes most values towards zero, so only a few blades reach far into the light. If all of them did, the shadow would just look smaller." },
          { title: "The outline stays the same", text: "No vertex moves. Compare the three pictures: only the colour of the tips changes." },
          { title: "Works for objects too", text: "Shadows cast by objects are sampled at the raised position as well, which is why blades light up inside the shadow of the cube." },
        ],
        initialState: "scene",
        states: [
          { id: "off", label: "Off", image: grassImage("reach-off", "The shadow of the cube without extra reach: an even dark area") },
          { id: "scene", label: "Strength 1, as in the scene", image: grassImage("full-scene", "The same shadow at strength 1, with scattered sunlit tips inside it") },
          { id: "strong", label: "Strength 2, top 30%", image: grassImage("reach-tips", "The same shadow at strength 2, with many short bright tips inside it") },
        ],
      },
      {
        id: "dots",
        title: "Blades that break into dots",
        description: "Thinner than a pixel, distant blades blur into one smooth tone. Sometimes a broken, hand-dabbed texture is wanted instead.",
        details: "A share of the distant blades, chosen by their own random number, is drawn 1.5 pixels wider and then cut back to its true shape by asking one question per pixel: does the pixel's centre lie inside the blade?",
        bullets: [
          { title: "Immune to MSAA", text: "MSAA smooths the edges of geometry. Here every sample in a pixel gets the same yes or no, so the dots stay hard." },
          { title: "Mixed, not switched", text: "The share rises gradually with distance, and dotted and smooth blades stand side by side." },
          { title: "Optional", text: "The scene currently leaves it off. The pictures are crops enlarged four times, taken with 4× MSAA." },
        ],
        initialState: "half",
        states: [
          { id: "off", label: "Off, as in the scene", image: grassImage("dots-off", "Enlarged distant grass with smooth, blurred blades") },
          { id: "half", label: "Half the blades", image: grassImage("dots-half", "The same crop with half of the blades broken into hard dots") },
          { id: "all", label: "All far blades", image: grassImage("dots-all", "The same crop with every distant blade broken into dots, giving a grainy texture") },
        ],
      },
      {
        id: "gold",
        title: "Gold blades that flash one by one",
        description: "Glitter spread evenly over a field looks like noise, and blades that are always gold look like a different plant.",
        details: "Gold blades grow in loose groups, and each one flashes on its own. Its brightness is a narrow pulse, (0.5 + 0.5 cos φ)¹², whose phase comes from the blade's bend and a random offset, so it is the wind moving the blade that sets off the flash.",
        bullets: [
          { title: "Only in the sun", text: "A blade lights up only above a set light level and not where it is buried in the grass, so shadows stay calm." },
          { title: "Follows the light", text: "The flash is weighted by the reflection of a thin fibre, so it is strongest where the blade would mirror the sun towards the camera." },
          { title: "Green again in between", text: "When the pulse is low the blade returns to the ordinary grass colour instead of turning into a dark gold one." },
        ],
        initialState: "glint-2",
        states: [
          { id: "none", label: "No gold blades", image: grassImage("gold-off", "Green grass on a slope without gold blades") },
          { id: "steady", label: "Constantly gold", image: grassImage("gold-steady", "The same slope with groups of blades that are all gold at once") },
          { id: "glint-1", label: "Flashing, 0.0 s", image: grassImage("gold-glint-1", "The first of three moments, with a few blades flashing gold") },
          { id: "glint-2", label: "Flashing, 0.4 s", image: grassImage("gold-glint-2", "0.4 seconds later, different blades are bright") },
          { id: "glint-3", label: "Flashing, 0.8 s", image: grassImage("gold-glint-3", "Another 0.4 seconds later, most of the earlier flashes have faded") },
        ],
      },
      {
        id: "glow",
        title: "Giving a thin blade a glow",
        description: "A gold blade is only a few pixels wide, so there is little light for Bloom to spread. Lowering the Bloom threshold would set the sunlit grass glowing as well.",
        details: "The scene currently relies on the Bloom built into URP: the gold is an HDR colour bright enough to pass the threshold, which gives a faint halo. Two stronger methods are also implemented, and both are switched off in the scene for now.",
        bullets: [
          { title: "Tip cards", text: "A small additive sprite sits on each gold tip and is faded by eight depth samples around it, so grass in front covers it softly. Size and strength are easy to control, but the glow is round and does not follow the blade." },
          { title: "Masked Bloom", text: "Gold blades are drawn alone into their own buffer and blurred without a threshold, then added to the scene's Bloom. The glow follows the blade and the rest of the grass stays clean, at the cost of extra passes." },
          { title: "Still being tuned", text: "Which method stays is not decided yet. The strengths in these pictures were chosen to make the difference easy to see." },
        ],
        initialState: "bloom",
        states: [
          { id: "bloom", label: "URP Bloom, as in the scene", image: grassImage("gold-glint-1", "Gold blades with a faint halo from the built-in Bloom") },
          { id: "cards", label: "Tip cards", image: grassImage("glow-cards", "The same blades with a round spot of light on each tip") },
          { id: "masked", label: "Masked Bloom", image: grassImage("glow-masked-bloom", "The same blades with a strong golden glow along their whole length") },
        ],
      },
    ],
  },
  {
    id: "ink-speed-lines",
    index: "03",
    title: "Ink Speed Lines",
    eyebrow: "Comic-style post-processing in Unity URP",
    year: "2026",
    description: "Above a set speed, a rendered forest turns into an ink drawing made only of pen lines. They follow the light and the motion of the image, and give way to colour again as the camera slows down.",
    details: "The effect is post-processing on the camera, so objects in the scene need no setup; only the ground is marked, to keep it from leaving trails. Unless a chapter says otherwise, its pictures share one camera position and one moment, travelling forward at 7.9 m/s. The clips can be slowed down to follow the change.",
    tags: ["HLSL", "Unity URP", "Motion vectors", "Post-processing"],
    cover: inkClip("cover", 0.5, "A camera ride through an autumn forest: the coloured image turns into black ink lines as it speeds up and returns to colour as it slows down"),
    chapters: [
      {
        id: "tone",
        title: "The light decides the density",
        description: "Speed lines pasted over an image ignore what is underneath. Here the finished picture tells every line whether it belongs there.",
        details: "After lighting, shadows, fog, Bloom and lens flare are done, the image is reduced to one darkness value per pixel. The darkness sets how much of the paper should be covered with ink, and the coverage sets how many lines are drawn there. Apart from the trails in chapter 03, nothing else affects the density.",
        bullets: [
          { title: "Overlap is counted in", text: "Lines placed at random overlap, so covering 95% of the paper takes about three full layers of ink. The number of lines follows −ln(1 − coverage)." },
          { title: "Blank paper is light", text: "The rays around the sun and the sunlit patches on the ground are not drawn. They are places too bright for any line." },
          { title: "Drawn in bundles", text: "Lines come in bundles that share direction, length and bend, like a hand hatching one patch after another." },
          { title: "About the comparison", text: "The first picture shows the image exactly as the lines read it, with the star-shaped flare explained in the last chapter." },
        ],
        initialState: "drawing",
        states: [
          { id: "scene", label: "Rendered image", image: inkImage("scene", "Autumn forest in colour with a sharp white star around the low sun") },
          { id: "tone", label: "Tone the lines read", image: inkImage("tone", "The same view in grey, showing how dark each spot should become") },
          { id: "drawing", label: "Drawing", image: inkImage("drawing", "The same view drawn with black lines radiating from the direction of travel, leaving white rays around the sun") },
        ],
      },
      {
        id: "ink",
        title: "Only ink, never paper",
        description: "An earlier version kept a paper-coloured gap around every line. It read as black shapes with white outlines cut into them, not as a drawing.",
        details: "Now the shader never draws paper. Dark areas are many lines crossing over each other, and the white between them is simply where no line landed. Solid ink is kept for what a pen would fill in: trunks and branches.",
        bullets: [
          { title: "Solid ink has a speed limit", text: "Shapes moving faster than about 1,000 pixels per second across a 1080p image lose their fill and break up into lines, so near trees dissolve while far ones stay whole." },
          { title: "Tapered tips", text: "Every line narrows towards both ends, which keeps the pen width even and still lets the edges of a dark area fray." },
          { title: "Some lines overrun", text: "In fast areas, about one line in ten may run past the dark area it started in, so shapes do not end along a clean edge." },
        ],
        initialState: "both",
        states: [
          { id: "solid", label: "Solid ink only", image: inkImage("solid-only", "Only trunks, branches and a few dark leaves in solid black on blank paper") },
          { id: "lines", label: "Lines only", image: inkImage("lines-only", "The forest drawn with lines alone, with trunks that look loose and broken") },
          { id: "both", label: "Both together", image: inkImage("drawing", "The finished drawing with solid trunks inside a field of lines") },
        ],
      },
      {
        id: "motion",
        title: "Lines turn with the motion",
        description: "A fixed set of radial lines looks the same on a near tree and on the horizon. Real motion does not: near things rush past while far ones hardly move.",
        details: "Motion vectors give every pixel its own direction and speed. Fast areas are drawn along the motion, slow ones with short lines along the form, and in between the two are mixed. A line is about as long as the distance its spot travels in 0.2 seconds, between 65 and 200 pixels at 1080p.",
        bullets: [
          { title: "Gaps between leaves", text: "The sky behind a tree has no motion of its own and would leave stray cross lines. Each spot therefore takes the motion of the nearest surface around it." },
          { title: "Independent of frame rate", text: "Motion is converted to pixels per second with the duration of the current frame, so a stutter does not stretch the lines." },
          { title: "Independent of resolution", text: "All sizes are given in pixels at 1080p and scale with the image height." },
          { title: "Trails behind objects", text: "Everything but the ground also pulls lines out behind its trailing outline, exactly along its motion. The faster it crosses the screen, the longer they get, up to 320 pixels at 1080p." },
          { title: "About the comparison", text: "The drawing normally starts at 5 m/s. For the first two pictures it was switched on by hand." },
        ],
        initialState: "fast",
        states: [
          { id: "still", label: "Standing still", image: inkImage("speed-still", "The forest drawn with short lines that follow trunks, leaves and ground") },
          { id: "slow", label: "2 m/s", image: inkImage("speed-slow", "The foreground breaks into streaks while the distance still follows the form") },
          { id: "fast", label: "7.9 m/s", image: inkImage("drawing", "Long lines radiating from the direction of travel, with only distant trees keeping their form") },
        ],
      },
      {
        id: "distance",
        title: "Distance thins the pen",
        description: "With one pen for everything, far trees are as black as near ones and the forest collapses into a flat pattern.",
        details: "Lines keep their full strength up to 8 m from the camera. From there they become thinner and paler, down to half the width and half the ink at 60 m.",
        bullets: [
          { title: "Two separate controls", text: "Width and ink strength fade on their own, and both distances are set on the material." },
          { title: "Tone still leads", text: "Distance changes the pen, not the plan: where lines go is still decided by the light." },
          { title: "About the comparison", text: "Both pictures are crops of the same frame at twice the size." },
        ],
        initialState: "faded",
        states: [
          { id: "same", label: "Same pen everywhere", image: inkImage("distance-off", "Enlarged distant trees drawn as dark and thick as near ones") },
          { id: "faded", label: "Thinner and paler far away", image: inkImage("distance-on", "The same crop with finer grey lines on the distant trees") },
        ],
      },
      {
        id: "transition",
        title: "Colour gives way at speed",
        description: "A cross-fade between colour and drawing shows two half-visible images on top of each other. The change should look like the speed is causing it.",
        details: "Past 5 m/s the drawing closes in from the corners towards the point the camera is heading for. Ink lines arrive first, on top of the coloured image, and the paper follows behind them. Slowing down plays it in reverse, from the centre outwards.",
        bullets: [
          { title: "Slow it down", text: "The change takes 0.6 seconds in and 0.8 seconds out. These two clips are recorded at 120 frames per second, so they stay smooth at a quarter of the speed." },
          { title: "Two thresholds", text: "The drawing starts above 5 m/s and ends below 3.5 m/s, so it does not flicker when the speed hovers around one value." },
          { title: "A wider view", text: "The field of view grows from 78° to 84° together with the ink and shrinks back with it." },
          { title: "Free when unused", text: "Below the threshold the pass is not queued at all." },
        ],
        initialState: "enter",
        states: [
          { id: "enter", label: "Speeding up", clip: inkClip("enter", 0.25, "Ink lines rush in from the corners and cover the coloured forest") },
          { id: "exit", label: "Slowing down", clip: inkClip("exit", 0.25, "The drawing opens from the centre and the coloured forest returns") },
        ],
      },
      {
        id: "flare",
        title: "Two flares for one sun",
        description: "Soft light rays look natural in colour, but lines cannot show a soft gradient: the whole glow turns into one empty patch.",
        details: "The scene has two lens flares on the same sun. The coloured image uses a soft one, and the drawing uses a hard-edged star whose rays stay readable as blank paper. They swap during the second half of the transition.",
        bullets: [
          { title: "Part of the picture", text: "Both are real lens flares in the scene. Leaves in front of the sun weaken them, and the drawing only sees the result." },
          { title: "Changed only while rendering", text: "Flares and field of view are set just before the camera renders and restored right after, so other cameras and camera scripts keep their own values." },
          { title: "Borrowed parts", text: "The soft flare is adapted from the Sun preset in the URP samples, and the ground texture comes from the Shader Graph samples." },
        ],
        initialState: "star",
        states: [
          { id: "colour", label: "Soft flare in colour", image: inkImage("flare-normal", "The forest in colour with soft golden rays around the sun") },
          { id: "soft", label: "Soft flare in the drawing", image: inkImage("flare-unswapped", "The drawing with an empty round patch around the sun") },
          { id: "star", label: "Star in the drawing", image: inkImage("drawing", "The drawing with clear white rays around the sun") },
        ],
      },
    ],
  },
];

// One-off shader experiments without a page of their own; they render as SideProjectCards under Rendering Studies.
export type RenderingSketch = Omit<SideProject, "category">;

export const renderingSketches: RenderingSketch[] = [
  {
    id: "stylized-grass",
    title: "Stylized Grass",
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
    tags: ["Shader Graph", "Depth Buffer"],
    description: "A water shader that compares the surface with scene depth to shape the shoreline and reconstructs world position so caustics stay fixed in the world as the camera moves.",
    media: [
      { id: "water", kind: "image", src: "/images/tech-04.webp", label: "Water", alt: "Depth-based stylized water shader" },
    ],
  },
  {
    id: "desert-wind",
    title: "Desert Wind",
    tags: ["HLSL", "Blender"],
    description: "A Journey-inspired desert in three layers: Blender dunes for the silhouette, HLSL vertex motion on the surface, and sparse particles that show the wind.",
    media: [
      { id: "desert", kind: "image", src: "/images/tech-06.webp", label: "Desert", alt: "Warm stylized desert rendering study" },
    ],
  },
];

export function getRenderingProject(id: string) {
  return renderingProjects.find((project) => project.id === id);
}
