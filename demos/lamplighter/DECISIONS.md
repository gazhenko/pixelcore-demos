# Decisions — The Lamplighter

- **Deliverable:** game — a small side-scrolling platformer, one level, 7 lamps, a great door; `?demo=1` attract run.
  Files: `release/lamplighter.html` (single file), `.mp4` + `.gif` of the demo run, `.png` + `@2x.png` still, NOTES.md.
- **Budget:** 90 min (the user's). First playable lit version by ~min 35; look rounds to min 72; capture after.
- **Frame:** 480×270, shown at the largest whole-number scale (×2 at 960×540, ×4 at 1920×1080). The smallest thing
  that must read is the hero: 28 px tall (10 % of the short side), hood + cloak + pole; the lamp glass 5×6 px. Camera
  scrolls horizontally only (scene 2400×270 = 5 frames wide, 1 tall); it follows the hero, snapped at the ends.
- **Opening view:** x 0–480: the hero on the first quay (start x 80, feet y 208), lamp 1 on its post at x 236 still
  dark, the near arcade (two piers and an arch) behind, the gap at x 400–448 with black water, far arches in haze.
  Later screens: lamps 2–7 at x 613 (bracket), 900 (hanging, under the bridge arch), 1300 (post), 1733 (bracket),
  1960 (post, raised walk), 2229 (bracket); the door at x 2312–2376 (64×76).
- **Input:** words only (the user's brief). Authority for every noun; I supply layout, palette, light numbers.
  Subject: a hooded lamplighter carries a flame on a pole through a flooded stone undercroft, lighting iron lamps.
- **Planes** (near → far; Oklab L×100 ranges):
  fore (z .14, parallax 1.1) — a near vault edge, 4 dark pillar slices and 4 long chains (live, own px), ink tones;
  holds the darkest dark.
  play (z .30–.56) — quays/walkways (slabs), stairs, piers + arch ribs at Z.WALL, lamps, door, water (L 6–70);
  holds the lightest light (lamp glass, flame, door glow).
  bg1 (z .676, parallax .75) — the undercroft back wall: coursed masonry, 128 px bays with tall arch openings,
  voussoir rings, a string course, soot under the vault, bricked and grilled bays (L 32–48), haze .14, detail .85.
  bg2 (z .808, parallax .5) — a second arcade seen through those openings: coursed round columns (L 29–45), haze .39.
  bg3 (z .94, parallax .1875) — far arches: round columns told in albedo flanks (the haze flattens their light),
  (L 26–42), haze .64.
  sky (parallax .05) — the cold haze at the back of the vault: 7 sine-wobbled bands (L 17–33), unlit, drifting rows.
- **Shapes:** vault ceiling band (0–.12 of H); back-wall piers + arch openings (openings 40–70 px wide, recurring →
  one recipe varied per instance: width, crown height, broken voussoirs); near-arcade piers (16–22 px wide) with
  arch rings at the top; quays as slabs (top 208, 16–24 px faces) broken into 6 runs + 2 stepping stones; two stairs
  (1-tile steps); a fallen block; the great door (64×72 arched, end wall); water band (y 232–270, 14 %).
- **Forms:** walls `formRelief` over coursed pattern (lit/shade sides from the bumps); piers `formRound` cylinder
  (lit left edge, shade right); arch rings = relief rings with radial voussoirs; quay tops `formPlane` pitch 60 (lit
  edge), faces relief; water flat + mirror; door planks ridged.
- **Materials:** STONE cold blue-grey ramp 8 steps (0x0f131a → 0xa6afb6), courses cell .035 (≈ 9 px blocks) on
  play/bg1, .05 on bg2, none on bg3; wear .3 (damp streaks follow courses). IRON 4 steps for lamps, chains, door
  bands. WOOD (door, pole) 4 steps. WATER near-black blue 3 tones, `receive` low, mirror. Quays and walls cast
  `slab`/`none`; piers `occ 0` (back walls), quays occ 255.
- **Light:** CLOSED (as built). Key: a weak cold light from the upper left (plan azimuth 125, elevation 40, 0x8fa6c4,
  i .3; the page runs it at intensity .5, face .35) — the grates far above; fill near .24 / far .40 (deliberately dark:
  the plan-check advisory on a low fill is accepted, the lamps are the light). litClamp .72. Lamps: 7 × warm 0xffb46a
  point, radius 124 px, intensity 1.5, model 'flame', off until the hero comes within 26 px (36 for the hanging one)
  → a flare (wider, stronger light falling back in held eighths, sparks) → lit for good; each adds a pool spill on bg1
  (w 190 h 150, gain 1.3, falloff .3) through a warm litRamp of the back-wall stone. Hero flame: point 0xffc27a,
  radius 66, i .7 with held flicker steps, at the pole tip; the pole leans to a lamp while lighting it. Door: when all
  lamps are lit a warm glow grows in the arch and a warm streak on the water. Air: cold haze 0x4a5e74 from .14 (bg1)
  to .64 (bg3). Reflections: createReflection on the water (y 232 down, alpha .55, tint 0xa8b8d0, fade .45, 1 px
  jitter, gap 0) mirrors quays, piers, hero and arches; every lamp and the flame draw a streak on it.
- **Motion:** play — hero (biped: idle/run/jump/apex/fall/land/reach, cloak tail), flame flicker (held steps), lamps
  kindle/flare + warm motes, water surface ripples + splash on a fall, deterministic drips from the vault with a
  ripple where they land, 7 hook chains (createHanger) that sway and ring when brushed, 3 bat roosts under the ribs
  that scatter when the light comes near; fore — 4 long chains in the fore plane's own px; bg1 — 6 pairs of far
  bats wheeling in bg1 px; sky — 4 row bands drifting (createRowDrift); bg2/bg3 — still masonry seen through the
  drifting haze. Timing: the door cracks, holds .25 s, then swings in ease-out-back (8 % overshoot) and settles; an
  unlit lamp shows a cold glint on its glass with a sparkle every 3 s (the next goal). Fixed 1/60 tick.
- **Palette:** the plan's lit+fogged plane ramps + STONE, IRON, WOOD, CLOAK, SKIN, WATER, SKY, flame/glass tones
  and warm litRamps of stone/iron/cloak/wood/back-wall under the lamps and the flame: 196 of 256 colours. Accent: amber lamplight —
  rare at the start (only the hero's flame), growing to 7 pools across the run.
- **Sound:** engine synth, off until the first key press: a bell-like chime (two partials) when a lamp lights, a
  soft tick per footstep, a low swell when the door opens. Muted in captures unless `--audio`.
- **Anchor:** none (style reference for the property most needed: dark-cave-single-warm-light — form held in deep
  shade, one pool in darkness).
- **Regions to check:** quay (coursed stone, lit top edge, face in shade), backwall (masonry, arches show depth).
  The water region was dropped from the plan: it is a mirror (black, mirrors lamps), so its two-values check does
  not apply; lamp (iron + glass, real pool), hero (reads at 1×) and door are judged on the sheet.
- **Game:** 8 px tiles; RUN_MAX 112, coyote .11 s, jump buffer .12 s; falling into water → splash, back on the last
  safe ledge (kept 14 px back from its edge) after 32 ticks (.53 s); R restarts; a start hint "LIGHT EVERY LAMP" + keys
  until the first move; HUD lamp glyph + "n/7" top-left; finish card
  "ALL LAMPS LIT - TIME m:ss". Water gaps are real gaps: holding one direction drops the hero into the first one at
  x 400 (the walks-through check stays open by design). Attract `?demo=1`: createPilot route, stops 12 px before
  each lamp for .5 s, lights all 7 and reaches the door in ~22 s, then restarts 7 s later.
- **Out of scope / BANNED:** enemies, death, sprite sheets, painted light, bloom halos, more than one wind.
