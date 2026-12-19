# Decisions — Kelp Cathedral

The spec this build follows. Where the build moved away from the first draft, the line says so ("was …").

- **Deliverable:** loop — 8 s seamless, 270×480 portrait; release/kelp-forest.html (single file), .mp4 + .gif
  (25 fps, whole loop), .png + @2x.png (best still), NOTES.md.
- **Budget:** 90 min (the user's). First lit version by ~min 35, look rounds to min 72, capture after.
- **Frame:** 270×480 (9:16), shown at whole-number scale (2× = 540×960). The smallest things that must read: a fish
  5×2 px (1.9 % of the short side), a bubble 2×2 px, an urchin 14–16 px across its spines. Camera locked, looking slightly up: the sea
  surface is the top 8.5 % of the frame (HS = 41 rows), the floor the bottom ~16 %, kelp columns fill the height between.
- **Input:** words only. The brief is the authority for every noun and for the light story; I supply layout,
  palette, forms and motion. Subject: inside a giant-kelp forest at midday, looking up at the bright surface
  through columns of kelp lit amber where the sun passes through them.
- **Light story:** light enters only through the surface (top), as slanted shafts from upper-left; the one warm thing
  is kelp lit through (amber), everything else is cool teal → deep blue; the floor and the depths stay dark,
  lit only in a moving net of caustics and where a shaft lands.
- **Planes** (nearest first):
  - fore (z .22, parallax 1.1): one near kelp column cut by the right edge (~15 % of frame), stipes + broad blades,
    dark olive, lit through to amber where a shaft crosses; a near rock bottom-left (z .23) with a coralline crust.
    Holds the darkest dark (bottom right).
  - play (z .40–.46): 2 big kelp columns (feet at x .22 / y .875 and x .62 / y .928, 6 stipes each, crowns bent
    over under the surface) from holdfasts with haptera on the rocks; floor of 4 boulders (y .84–1) with a coralline
    fringe and tufts, 3 urchins on the boulder tops, the bubble crack (x .52, y .913). Haze 0. (Was: a rubble band
    across the play floor — removed: the env rim drew a ruled cream line along its top; bg1's cobble band shows
    between the boulders instead.)
  - bg1 (z .68, haze 24 %): 3 kelp columns, smaller, olive-teal; cobble floor band at y .85.
  - bg2 (z .80, haze 48 %): 3 thinner columns, teal; cobble band y .81.
  - bg3 (z .92, haze 70 %): 6 pale silhouettes (was 4), cobble band y .758.
  - sky (z ≥ .97, unlit): the water body painted top → bottom bright teal-white → deep blue; the sea-surface band
    rows 0–HS repainted per frame from the surface waves (5 tones, a bright window round x .30). Holds the lightest light.
- **Shapes:** sea surface band [0, 0, 1, .085]; water below; near kelp column foot (.94, 1.04); play kelp A, B as
  above; boulders: (.13, .965, rx .20), (.50, .985, rx .19), (.86, .95, rx .16), (.36, .995, rx .07) — lobed blobs;
  bg kelp columns per plane (COLS in main.js); a cobble floor band per bg plane. Recurring: kelp column (one painter:
  holdfast, sinuous stipes, alternating blades, bladders, seeded per column), blade (a ribbon whose midline turns
  from 20–55° to its tip angle, tapered, scalloped edge), boulder (lobed blob), urchin (star poly). Edges: blades
  scalloped, rocks lobed, far cobbles soft.
- **Forms:** stipe flat (1–3 px); blade relief along its ribbon; bladder sphere; boulder relief + cell pattern
  (cracks) + grain, casts (OCC_CAST); coralline crust relief lumps clipped to the rock crest; urchin sphere.
- **Materials:** KELP olive ramp (#12160a → #eab852, 10 steps), body 3 (far) to 4 (play, fore), streaks along the
  blade; blades transl 1, receive .8 — glow amber where the key reaches them from behind; stipe transl .3; bladder
  transl .7, gloss .2. ROCK cool grey-brown (9 steps), body 5, cells 15 px + grain, wear .25. CORALLINE pink
  (6 steps) on rock crests. URCHIN deep violet (5 steps), body 2, gloss .45, 11 long spines, z .405 (in front of the crust). FISH silver (5 steps), countershaded,
  drawn per frame unlit.
- **Light:** key = the sun at the surface, behind the scene (azimuth 105, elevation 40, warm [1, .77, .46] × 2.0,
  keyLight behind, face .3; was ×1.35): fronts in half light, kelp lit through. Ambient near/far teal, form .45; GI
  sky teal. Air: haze toward #2a6670 at 24/48/70 %. The darkness map (dark 1, darkAmbient .45) carries the light on
  the play and fore planes: one function sunAt(x, y) — a depth falloff (.16 → .06), the shafts from the surface
  along the light, and on the floor (y > FLOOR_Y − 6) the caustic net — drives three things that agree: the
  darkness map, the additive shaft bands drawn in the water (z .6, behind the play plane, 3 nested lengths at .05
  each), and the plankton's brightness. Soft point lights (intensity .8, radius 52, aspect .45) where shafts 0, 1
  and 3 land on the floor, moving with their shafts; their colours are in the palette (lamp-ramps). Contact
  occlusion under the boulders. Bloom threshold .95, no halo.
- **The sea surface:** three travelling waves (WAVES in main.js: 2, 3 and 1 cycles per loop, three directions). The
  surface band is their summed height seen from below (rows converge toward the band's lower edge); the caustic net
  on the floor is their crests (each bent by the next wave) focused onto the rock (floor px × .48 across, × .72 along), lines at .13 / .26 → 1 / .4 / 0.
  One cause for ripples and caustics. The darkness map does not reach the far planes, so on bg1's cobble floor
  (y .85–.985) the net's brightest lines are added as light (BEAM, add .13, z .665, cells ×1.1 / ×1.3 finer).
- **Motion:** T = 8 s. One surge field surge(x, y, t, lag) = .75·sin(2π(t/T − (H−y)/900 − x/1400 − lag)) +
  .25·sin(2π(2t/T − (H−y)/500 − 1.5·lag) + .8): 1 cycle per loop + a 2-cycle harmonic, phase lagging with height and
  with depth (lag per plane). Kelp: one warp per column (pin bottom, bend 1.3, held 5 Hz), amp fore 6, play 5,
  bg1 3, bg2 2, bg3 1 px (lag 0, .06, .12, .18, .24). The school rides the same surge (±4 px) and so does the bubble
  column (its lean grows as it rises). Shafts: drift ±5 px (1–2 cycles), edge shimmer (half width ±1 px, 3–5
  cycles) and reach shimmer (each nested band's end ±3.5 % along the light); strength held (was: alpha steps — a whole shaft re-toning at once made a PULSE). Bubbles: loopParticles,
  7, life 4 s, rise 175 px from the crack, wobble. Plankton: 18 specks, 1-cycle drift. Fish school: 40 fish on a
  closed figure across the middle (one lap per loop, x ± .27W, y ± .04H), turning twice; the school turns as one
  body, the turn rippling from its front to its back (a lag of .006 s per px, ±.19 s across the school): while
  turning (|heading| < .22) a fish shows its flank as a bright 3×2 flash. Drawn at z .62: behind the play kelp, in
  front of bg1.
- **Held steps:** everything slow steps at 5 Hz (5 frames at 25 fps, 12 ticks at 60): the sway on frame 0 of the
  hold, the shafts and plankton on frame 1, the caustic net on frame 4. Parts that share px step at most one frame
  apart (two or three apart read as a limp); no part re-tones more than ~7 % of the frame on one frame. The fish,
  the bubbles and the surface band move every frame.
- **Palette:** WATER 13, SURF 5, KELP 10, ROCK 9, CORAL 6, URCHIN 5, FISH 5 (+ fogged), BUBBLE 2; kelp/rock/coral
  mixed under the key (mixRamps), kelp lit through (litRamp ×1.6), far fogged ramps per plane, shaft veils over the
  water (3 levels), kelp/rock/coral under the landing-pool core. 196 of 256. Accent: amber of lit-through kelp,
  rare pink coralline.
- **Sound:** none (a silent loop).
- **Anchor:** none — style reference vertical-shaft-light-column (a tall frame, a column of light).
- **Regions to check:** kelp-a (play kelp: olive blades, amber where lit), boulders (rock: lumps, lit tops, pink
  fringe), near-kelp (fore: dark olive, glowing edges), surface (bright band, rippled), far-kelp (bg3: pale
  silhouettes in haze).
- **Out of scope / BANNED:** no sprite sheets or bitmaps; no outlines; no per-frame noise; no drawn halos; no sun disc;
  no simulated flock (closed-form school only); no sound.
- **QA:** seam byte-exact at t = 8; record --check CADENCE OK, no PULSE; shot --strict 0 errors; plane shares ≥ 8 %;
  kelp reads olive in shade and amber in a shaft; floor shows caustic dapple; fish read as a school at 1×.
