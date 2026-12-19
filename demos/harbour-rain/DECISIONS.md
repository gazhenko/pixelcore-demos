# Decisions — Harbour in the Rain

- **Deliverable:** loop — 8 s seamless, 480×270, 25 fps capture; release/harbour-rain.{html,mp4,gif,png,@2x.png}.
- **Budget:** 90 min (the user's); first working version by min 35, look rounds to min 72, capture after.
- **Frame:** 480×270 (16:9, output ×2/×4 whole). Smallest thing that must read: a lit window 5×7 px (2.6 % of the
  short side) with a 1 px mullion, a mooring rope 1 px, a rain streak 1×5 px. Locked camera, side view across the
  water from a low point on the opposite jetty.
- **Input:** words only (the user's brief). The authority for what is in the frame; layout, values, palette, motion
  are mine and written here. The subject: a sleeping fishing quay at night in steady rain, a lighthouse sweeping
  beyond it, everything doubled and broken in black water.
- **Planes** (near → far; value = Oklab L×100):
  - fore (z .22): left pilings + right piling + jetty plank edge along the bottom, wet wood, L 4–18, 2–3 tones + a
    cool wet sheen on the edges, ~13 %.
  - play (z .42): quay wall + cobbled quay top, lamppost + lantern, bollards, 3 moored boats, ropes; L 6–70
    (holds the darkest dark: hull undersides; and the lightest light: the lantern glass).
  - mid (z .676, haze ~22 %): 8 tall crooked houses, slate roofs, chimneys, windows (7 of ~50 lit); L 12–55.
    Below the quay waterline it also holds the water under the quay: a rippled surface (formRidged, period 5 px)
    with the houses mirrored into it.
  - far (z .94, haze ~55 %): headland, breakwater, lighthouse (cool-white lantern); L 18–45; with its mirror it
    shows ~8 % of the frame.
  - Past z .58 a px takes no point light: the planes behind the play plane are lit by env.areas (the window spill
    and the lantern's pool on the house fronts) and the key.
  - sky (z 1): rain-cloud night sky, 7 bands, darkest top #0c0d1c → horizon haze glow #3c3c66; L 10–35.
  - water is not a shape: each plane mirrors itself below its own waterline (sky + far below y .545, houses about the
    quay waterline .60, quay baked in play, boats per frame).
- **Shapes** (x, y, w, h as shares): sky [0,0,1,.56]; headland outline x .30–1, top .37–.50, foot .545; breakwater
  [.52,.525,.48,.02]; lighthouse tower x .848–.882, y .262–.524, lamp [.8565,.227,.017,.029], gallery and cap;
  headland top .35–.49; 8 houses x 0–.66, facade tops .14–.27, gable/eave roofs, foot .48, each .068–.092 wide,
  leaning ±.006–.011, yaw ±22–34 alternating; chimneys with red pots; quay top [0,.48,.672,.042]; quay wall
  [0,.52,.672,.082]; lamppost x .465, lantern [.4605,.265,.015,.034];
  boats A [.06,.55,.19,.085], B [.30,.585,.13,.05], C [.70,.50,.15,.08] (out in the harbour); fore pilings
  [0,.40,.05,.60], [.054,.60,.028,.40], [.936,.46,.064,.54], planks stepped top .954–.966. Recurring: houses
  (width, height, lean, yaw, roof kind, window rows and sizes per house), windows, boats (3 different hulls).
- **Forms:** sky gradient + two cloud fields; headland facets (cell .06; relief bumps are ignored by formOf);
  breakwater plane pitch 25 facets .03; quay wall flat with jittered courses (a ridged form read as a railing); quay
  top plane pitch 68 (cobbles foreshortened) with 22 baked puddle lenses; facades formPlane yaw ±22–34 alternating
  (crooked: neighbours take different light) with courses/boards; roofs pitched (slate scales); lighthouse cylinder
  with 4 bands; hulls with strakes every 3 px; pilings cylinder with chipped edges and wet sheen runs.
- **Materials:** STONE quay courses cell .045 (12 px), wet: gloss .5, receive .8; COBBLE tiles cell .025; PLASTER
  ×3 (grey-blue, ochre, rose) grain/courses cell .03; boards (one house) cell .02; SLATE scales cell .02, gloss .3;
  WOOD hulls boards along u cell .02; IRON lamppost/bollards; GLASS dark windows reflect .3; WARM glass emis 100–110;
  LH glass emis 120 cool.
- **Light:** key = moon behind rain cloud, azimuth 125, elevation 40, colour #8a92d0, intensity .95; fill .28 / .33
  (cool violet); fgLight .45 (the near plane is lit form at z .22, not frame ink). Lamps: quay lantern (#ffb060,
  point light on play, radius .30, STEADY intensity 1.5: a flickering cast light boiled the quay; the flame flickers
  on the glass only, 5 Hz) lands on the quay top, wall and boat B and throws the barrel's and boat A's shadows; on the
  house fronts it is an area pool 250×170 px, gain .42, falloff .4; 7 lit windows = areasFromEmitters (max 7, gain
  .32, areaGlow levels 1/.62/.3, wobble .3); lighthouse = point light on far, 1 + .8 × facing (its area pool read as
  a drawn disc and was dropped). Beam: two opposite nested veil wedges (3 widths, alpha .075–.1) through the haze,
  one turn per 8 s, a glare when it faces us. Air: haze #34365e from .15 to .55, a mist bank on the far waterline,
  rain warm-tinted within 46 px of the lantern. Reflections: sky + far + mid baked per plane (mid: 2 px rows, jitter 3,
  and what mirrors darker than the ripple gives way to it, so the unlit window grid does not repeat), quay baked in play, boats
  per frame (fx.mirror), lights as broken streaks (fx.streak). Contact: bakeOcclusion on play and mid. Bloom on
  emissive only, halo 0.
- **Motion:** loop T = 8 s; every period divides 8.
  One swell field (wave, amp 2, length 32, 3 waves per loop, 5 Hz) moves the mirrored rows of sky, far, mid and
  play (4 row warps). far → beam turn (1 / 8 s), mist bank drift (one noise wrap per loop) · mid → one lit window
  goes out 3.6–6.4 s; a dark one is lit: match 0.6 s, flare 0.8–1.0, steady, dims 4.2, out 4.4 · play → boats bob,
  surge and rock closed-form (wave, periods 8 / 4 / 2.67 s; bob 1 px, surge 2 px on A and B, whole-px shear), four
  ropes go from straight to ~6 px sag and back (sag from a fixed length 1.035 × rest), A and B half a loop apart;
  masthead pennants (A pale, C red) flap down-wind (5 Hz, 4 frames), lantern flame on the glass
  (5 Hz) · gull on the right pile: looks to town, turns through a held front view (2.9 s) to the sea, back at 6.6 s;
  stretch: crouch 4.8, half 5.0, V 5.2–5.4, half 5.4, loose 5.6, rest 5.8 · rain → two sheets (7 and 5 falls per
  loop, one x-wrap) + 26 splash slots on water and quay (re-rolled per cycle). Tried and dropped: chimney smoke
  (1–2 px grey poles at 1x), a scud veil in the upper sky (invisible after the snap). Drips off the planks were not
  built. The sky itself moves only through the rain, the beam and its mirrored rows.
- **Palette:** ramps sky(7), stone(6), cobble(5), plaster×3(5), slate(5), wood(5), boat paint ×2(4), iron(3),
  glass(3), warm glow(5), cool glow(4) + plan-made lit tones (lantern over stone/plaster/wood, key over all) + air
  ramps for beam/haze/mist/rain, gull tones; 250 of 256 used. Accent: warm amber, < 1.5 % of px (windows,
  lantern, their streaks).
- **Anchor:** none
- **Regions to check:** quay wall (wet coursed stone, lantern pool without rings, L 15–45), house fronts (plaster vs
  slate, lit/shade differ per house), water (sky + broken streaks, darker than sky), lighthouse (cylinder, cool
  glass), boat A (wood hull, round bilge), fore pilings (dark, 2–3 tones).
- **Out of scope / BANNED:** no sprite sheets, no drawn halos or glow discs, no outlines, no per-frame noise, no
  Math.random. The optional living thing is a herring gull, 15 px tall, on the right piling.
- **QA:** quay + lamp pool, house row windows, water reflections, lighthouse + beam, boats + ropes, rain at 1×.
