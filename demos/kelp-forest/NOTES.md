Handed over at min 75 of 90 (84 %), CAPTURE NOW. Open: none.

# Kelp Cathedral — notes

**The brief.** A pixel-art loop, 270×480 portrait, 8 s, seamless: inside a giant-kelp forest looking up at a bright
rippling sea surface, slanting sun shafts that shimmer and drift through blue-teal haze, caustics on the rocks
driven by the same surface as the ripples, giant-kelp stalks rising like cathedral columns from a rocky floor, blades
and gas bladders glowing amber-green where the sun passes through them and dark olive elsewhere, 3+ kelp planes
fading to pale silhouettes, boulders with a pink coralline fringe and a few urchins in dappled light, a school of
small silver fish that turns as one and flashes as it turns, a thin bubble column from a crack, a few plankton
specks; one shared swell causing the motion, light falling off from the bright surface to the dim floor. Fewer
things done beautifully.

**What was made.** A custom pixelcore scene (`main.js`, spec in `DECISIONS.md`) on six depth planes: the water and
surface band (unlit sky layer), three haze planes of kelp (6, 3 and 3 columns at 70 / 48 / 24 % haze, each over a
cobble floor band), the play plane (two big kelp columns on four lobed boulders with coralline crust and tufts,
three urchins, the bubble crack) and a near kelp column plus a near rock framing the right and lower left. One kelp
painter makes every column (holdfast with haptera, sinuous stipes whose crowns bend over under the surface,
alternating scalloped blades with relief, sphere bladders); blades are fully translucent, so the key from behind
lights them amber where it reaches them. One function, `sunAt(x, y)`, is the light: a depth falloff plus five
slanted shafts from the surface, and on the floor a caustic net; it fills the engine's darkness map every frame (the
key on the play and near planes), places the additive shaft bands in the water and sets the plankton's brightness.
Three travelling waves (`WAVES`) are the sea surface: the band at the top is their height seen from below, and the
caustic net is their crests focused onto the rock; on the far cobble floor the net's brightest lines are added as
light. Three soft point lights sit where the long shafts land and move with them. Motion: one surge field sways
every column (phase lagging with height and with depth), and the fish school and the bubble column ride the same
surge; shafts drift and shimmer at their edges and reach; the school (40
countershaded fish) laps a closed figure once per loop and turns twice, the turn rippling from front to back with a
bright flank flash. Slow things step in held 0.2 s steps (sway on frame 0, shafts on 1, caustics on 4), so no frame
re-tones more than ~7 % of the picture.

**How to view.** Open `release/kelp-forest.html` in any browser with WebGL2: a single self-contained file
(2.67 MB), no network, no click or focus needed — it plays at once and loops forever. The canvas fills the
window; the 270×480 frame is drawn at the largest whole-number scale that fits, in device pixels, letterboxed on
black (measured: 2× = 540×960 centred in a 1920×1080 window; 1× in a 1280×800 one). `release/kelp-forest.mp4` and `.gif` are the
whole loop once (8 s, 200 frames at 25 fps) and repeat seamlessly; `release/kelp-forest.png` is the best still at 1× (t = 1.8 s, the school mid-turn in a shaft, half of it flashing) and
`kelp-forest@2x.png` the same, nearest-neighbour ×2. From the source: serve this folder and open `index.html`
(`?t=<sec>&paused=1` freezes a moment).

**Key numbers.** 270×480; T = 8 s, seam byte-identical at t = 8 (record --check SEAM OK), CADENCE OK, no PULSE; mean
change 3.1 % of px per frame, largest step 7.3 % (the sway's comb). Palette 196 of 256 colours. Light: one key (the
sun, behind, ×2.0) through the darkness map + 3 soft landing pools; 4.27 stops of light range on the play band, dark
share 13 %. 15 warps (one per kelp column) on 5 surge fields (one per plane), 40 fish, 7 bubbles, 18 plankton specks. Plane shares (r14): near 15 %,
play 24 %, bg1 13 %, bg2 9 %, bg3 9 %, water and surface 32 %.
Release: kelp-forest.html 2.67 MB; kelp-forest.mp4 1.84 MB (1080×1920, ×4 nearest, h264, 200 frames); kelp-forest.gif
2.83 MB (540×960, ×2, recorded twice and byte-identical); kelp-forest.png 114 KB (270×480); kelp-forest@2x.png 135 KB
(540×960).

**Shortfalls.**
- The engine's darkness map only reaches the play and near planes, so the caustic net is two things: the key
  modulated on the boulders, and plain added light (the net's brightest lines) over bg1's cobble floor. On the dark
  boulders it is a fine shimmer at 1×, not bold cells, and the far floor's net is flat light, not shaded by form.
- The shafts' shimmer is at their edges and reach only: an earlier whole-shaft brightness flicker re-toned ~11 % of
  the frame on one frame (a PULSE) and was dropped, so the shafts read steadier than real ones.
- Fish are 5×2 px: at 1× they read as a school of dark-backed silver slivers that flash on the turns, not as
  individual fish. The urchins are small dark spiky balls on the boulder tops; the floor is dim by design, so they
  do not stand out.
- The far kelp planes are one recipe, varied by seed; at a glance the bg3 silhouettes are similar.
- Things that fought the engine and were simplified: a rubble band across the play floor (the env rim drew a ruled
  cream line along its top — removed, bg1's cobbles show instead); the darkness map had to be strong (dark 1, key
  2.0) for the kelp's translucency to show; warps default to 10 Hz (set to 5 to match the held light); light
  stepping on the sway's own frame gave uneven holds, so the shafts step one frame after it and the caustics one
  frame before.

**Not verified.** Only headless Chromium with hardware WebGL2 on this machine (no Firefox/Safari, no mobile, no
high-DPI screen); frame rate under load was not measured; the GIF was checked by its size and the record script's
cadence report, not watched in every viewer; colour accuracy of the MP4 (yuv420 chroma) was not compared with the
PNG.
