# Decisions — Windmill at Golden Hour

- **Deliverable:** loop — 8 s seamless, 560×240, shown at whole-number scales; files: release/windmill-meadow.html
  (single file), .mp4 + .gif (25 fps, twice), .png + @2x.png, NOTES.md.
- **Budget:** 90 min (the user's). First working version by min 35, look rounds to min 72, capture after.
- **Frame:** 560×240 (21:9, the brief's wide frame). The smallest things that must read: a washing item 4×5 px, a
  bird 4×2 px (wings up/down), a fence post 2 px wide, a wildflower head 2×2 px. The windmill is the subject: buck
  40×48 px (20 % of the short side), sails radius 52 px. Output at ×2 / ×3 nearest; camera locked, side view with a
  slight downward look over the meadow.
- **Input:** words only (the user's brief). Authority for: what is in the frame, the key (low, warm, from the left,
  a little behind), the colour story (warm gold light, cool lilac-blue shade), what moves and that one wind drives it.
  Subject: a wooden post mill on a hill above a late-summer meadow an hour before sunset, everything stirred by one
  westerly wind.
- **Planes** (far → near; value range is Oklab L×100):
  sky z 1 (unlit, painted bands; L 62–90; holds the LIGHTEST light: the sun's glow on the horizon at left) ·
  ridge BG3 (far downs + a far tree line, lilac in golden haze, fog 68 %, L 60–74, detail .4) ·
  downs BG2 (rolling downs with hedgerow lines, fog 45 %, L 50–68, detail .6) ·
  hills BG1 (near hills, copses and field strips, fog 22 %, L 42–62, detail .8) ·
  play (the mill hill and meadow, mill, tree, cottage, fence, washing; L 18–92, full range) ·
  fore (tall grass and wildflowers along the bottom edge, 11 % of the frame, 3 tones, L 14–40: holds the DARKEST dark).
  Shares: sky ≈ 37 %, ridge ≥ 8 %, downs ≥ 8 %, hills ≥ 8 %, play ≈ 30 %, fore ≈ 11 %.
- **Shapes** (fractions of the frame): sky [0,0,1,.5] · ridge top line .32–.39, a far tree line scalloped along it ·
  downs top .45–.50 · hills top .57–.62 · meadow: hill crest at (.60,.63), falling to .77 left and .74 right ·
  buck [.565,.33,.07,.20] with a curved cap roof, a ladder/tail pole down to the right · post + trestle
  [.588,.53,.024,.12] with two raking quarter-bars · sails: 4 arms, hub (.60,.40), radius 52 px, each a stock with a
  lattice sail on the trailing side · tree: broad oak crown [.10,.27,.19,.30] of 5–7 lobes, trunk [.185,.52,.024,.20] ·
  cottage [.80,.60,.12,.13] gable end + side wall, roof ridge .50, a chimney · washing line from the cottage to a pole
  at x .70, 4 items · fence: posts + 2 rails from x 0 to .42 along y .79–.84 (recipe, each post its own lean) ·
  fore grass band y .87–1 with a broken top edge. Recipes: fence posts, grass tufts, hedgerow trees, wildflowers.
- **Forms:** sky flat · far planes: rolling LOBES (front-most owns a px), normals from the top's slope near the
  crest and from long swells deeper (coombs lit on the sun flank, lee in the fill), quantised to thirds (rigid) · meadow `formPlane` pitch 62 with a
  horizon at .60 (tufts shrink toward it) · buck: front face plane yaw −20 (towards the viewer-right), left side face
  yaw +55 (towards the sun, lit), both ridged boards along v · cap: round cylinderX · post: round cylinder · sails:
  flat with ridged lattice (relief so each step is re-lit) · crown: relief lobes, bumps · trunk round cylinder ·
  cottage: gable face plane yaw +40 (lit, facing left), long wall yaw −35 (shade), roof planes pitch 35 ·
  fence posts bevel, rails ridge bevel · fore grass relief.
- **Materials:** buck: weathered oak boards, unit 4 px wide boards running vertically (.017 of the short side),
  matte, OCC_CAST · cap: tarred boards, darker · sails: canvas (cream, transl .5 so the back light glows through) on
  wooden lattice · post: timber grain along its axis · crown: leaf clumps 6–9 px (`crownMass`), transl .12 (at .5 the back light lit the whole crown evenly) · trunk: bark streaks
  vertical · cottage: limestone courses 4 px, roof: stone slates in tiles 4 px · meadow: grass in vertical tufts,
  2–3 px marks near, merging to patches far; dry ochre with green · fore grass: blades 1–2 px wide, 8–20 px tall ·
  far planes: patches only (detail ≤ .6).
- **Light:** key from azimuth 168° (left, slightly above), elevation 18°, behind the scene (`keyLight`): warm
  `#ffc27a`, intensity 1.9, `sun.face` .2 (fronts that face the viewer sit in the cool fill, flanks toward the sun
  glow), `litClamp` 1; rim planes on silhouettes' left edges. Fill cool lilac-blue: ambient near [.12,.13,.31], far
  [.13,.13,.23], `ambient.form` .45 (the sky fill models boards and tufts the key misses), `gi.far` .3. No lamps (the
  cottage window is a dark recess). Air: warm golden fog per plane (densities .30 / .42 / .52 on bg1 / bg2 / bg3,
  near colour [.52,.40,.27]); the sky's glow round the sun at (−20, 98) px. Cast: an own primitive,
  `castOnGround` — every caster px of the mill, sails (their t = 0 pose), tree, cottage and fence is thrown along the
  low sun (x + 1.5 h, foot + .42 h, h = height over its own foot) onto ground px and written as KEY SHADE (occ 255);
  `sun.farShadow` .08. Contact occlusion (`bakeOcclusion`) at every foot. Cloud shadows: fx veils restricted to each
  far plane's own depth band (`on: [z0, z1]`), because `env.loop` freezes the cookie's drift.
- **Motion** (T = 8 s; every period divides 8): ONE `createWind({ loop: 8, scale: −150 px })`, gusts travel
  left → right. sails → `createPart`, 1 rev / 8 s anticlockwise, 40 steps of 9°, each held 12 ticks (5 frames at
  25 fps, 6 at 30) · meadow tufts → `createWarp` tiles of 24 px in 5 bands, amp 1.2–2.6 px (tiles holding a standing
  thing are skipped, so the heal never smears a post) · fore grass → `createWarp` every 20 px, amp 5 px · gust sheen →
  where the same wind field pushes hardest, a warm additive veil in two flat levels on the meadow's own depth band
  (grass laid over shows its pale undersides), rolling right with the gust · tree crown → two `createWarp`, pinned
  bottom, amp 2.4 px · washing → `createWaveCloth` per item (3–5 waves per loop), amp and swing read from the wind
  at its x · chimney smoke → `createPuffs` (smoke), leaning right with the wind · birds (3) → closed loops, 1 lap per
  loop, 10–14 wing beats, 3 poses · clouds: the cirrus and mackerel fields are baked; 7 thin wisps form, drift 24 px
  right and thin away within the loop (staggered) · cloud shadows: 6 veils, one or two per far plane, drift right
  and come and go in 3 flat levels.
- **Palette:** sky ramp (14 from 8 stops, deep zenith blue → lilac → peach → pale gold), cloud (6, lilac shade →
  gold belly), far ramps per plane hazed by `litRamp` with that plane's fog, grass (8, desaturated straw), green
  grass, oak timber (7), tar (5), canvas, leaf (7), bark (5), limestone (6), slate (5), linen (5, warm), blue, red,
  flowers (poppy, scabious, yarrow, ragwort) — accents. Plus the lit mixes of every play material under key + cool
  fill (`mixRamps`). 212 of 256.
- **Anchor:** none (style reference for depth through haze: daylight-fog-layers, judged by eye).
- **Regions to check:** windmill buck (boards, lit left side / shade front), tree crown (leaf clumps, lit rim left,
  shade right), meadow (grass tufts, long cast shadows raking right), cottage (stone courses, lit gable), hills
  (patchwork fields in haze), sky (bands + lit cloud bellies).
- **Out of scope / BANNED:** no sprite sheets or pasted images; no painted shadows (casts are key shade in the occ
  byte; the two exceptions, drawn as fx veils on one depth band each, are the moving cloud shadows and the gust sheen);
  no foreshortened sail disc (the sails turn face-on in the picture plane: a turning part cannot foreshorten, see
  NOTES); no figure unless it reads at 1× (optional miller deferred); no sound; no private sines on things the wind
  moves (the birds' and the washing's own cycles are periodic forms, the push is the wind).
  QA: windmill reads at 1×, cast shadows long and raking right, 3 haze planes step apart, gust visible rolling,
  seam byte-exact.
