Handed over at min 74 of 90 (82 %), CAPTURE NOW. Open: none.

# Windmill at Golden Hour — notes

**Brief.** A wooden post mill on a gentle hill above a late-summer meadow, an hour before sunset. Low warm sun from
the left, a little behind the scene; long shadows of the windmill, a lone broad tree and a fence raking across the
grass. One wind from the left drives everything: the sails turn steadily in held whole-frame steps, tall grass and
wildflowers sway in travelling gusts, the tree's crown stirs, a line of washing beside the miller's small stone
cottage flaps, a few birds wheel high up. Behind: hill planes and a far tree line fading, plane by plane, into warm
golden haze. A sky in wide bands with long thin clouds lit from below; cloud shadows sliding over the far hills.
Warm golds and ochres in the light, cool lilac-blue in the shade. 8 s seamless loop, 560×240.

## What was made

- **One page, all procedural** (`main.js`, pixelcore engine, no images): six planes — painted sky (z 1), ridge,
  downs and hills behind the play plane, the meadow hill with the mill, tree, cottage, fence and washing, and a
  foreground grass band.
- **Light.** Key from azimuth 168°, elevation 18°, behind the scene (`keyLight`), warm `#ffc27a` at 1.9 with
  `sun.face` .2, so fronts sit in a cool lilac fill (`ambient.form` .45 lets that fill model boards and tufts) and
  the flanks toward the sun glow. Lit / shade sides on the mill (lit weatherboarded side, lapped breast in shade),
  the cottage (lit gable, shaded long wall), the crown (clumps lit on the left), the far lobes (sun-flank swells lit,
  lee in the fill). Rim plane on the left silhouettes (crown, trunk, mill, sails, gable, chimney, washing).
- **Long cast shadows**: an own primitive, `castOnGround` — every caster px of the mill, sails, tree, cottage and
  fence is thrown along the low sun (x + 1.5 h, foot + .42 h) onto the ground px and written as key shade (occ 255),
  so the engine lights it as shadow (19 % of the play plane is in the key's cast shadow).
- **Depth through haze**: three far planes of rolling lobes with tree lines and field strips, each fogged into warm
  golden haze by its own density (.30 / .42 / .52); far band L spread 33.
- **One wind** (`createWind`, gusts travelling left → right) feeds every soft mover: the meadow (24 px warp tiles),
  the fore grass, a warm gust sheen that rolls across the meadow where the field pushes hardest, the crown (two
  warps), the washing (wave cloth, amp and swing from the wind at each item, the swing running down the line) and the
  chimney smoke (leans right). The sails turn anticlockwise, 40 held steps of 9° per loop, 12 ticks each (5 frames at
  25 fps). Three birds wheel in closed loops; seven thin wisps form, drift and thin away; cloud shadows drift over
  the far planes in three flat levels.

## How to view

- `release/windmill-meadow.html` — the single file: open it in a browser (Chromium with WebGL2). It starts
  animating at once (no click, no focus needed) and fills the window at the largest whole-number scale that fits,
  letterboxed on black (×3 in a 1920×1080 window, ×2 at 1280×720).
- `release/windmill-meadow.mp4` / `.gif` — the whole 8 s loop at 25 fps (the GIF loops forever).
- `release/windmill-meadow.png` (1×) and `release/windmill-meadow@2x.png` (nearest ×2): the still at t = 1 s.
- Live dev page: `node $S/scripts/serve.mjs --port 8626` from this folder, then `index.html`.

## Numbers

- Loop: T = 8 s, 200 frames at 25 fps. `record.mjs --check`: SEAM OK (t 8 byte-identical to t 0); CADENCE OK (the
  sails' held steps are 5 whole frames at 25 fps, 6 at 30); `--twice`: all 200 frames byte-identical.
- Motion: 83 % of screen tiles and 29.7 % of px change over the clip; every plane moves (play 66 %, downs 28 %,
  ridge 24 %, sky 17 %, hills 13 % of their px); mean 1.2 % of px per frame.
- Light: play band 3.26 stops (p90/p10), far planes 2.8 stops each (they model; they were 0.4 before the swell
  normals), 18.9 % of the play plane in the key's cast shadow; dark share 1.6 %; far band L spread 33.
- Palette: 212 of 256 colours ("scene"); 171 distinct colours in the frame.
- Bake: ~0.33–1 s (node-run: bake 333 ms, enter 427 ms on the last run); the page is up in about a second.
- Files: `windmill-meadow.html` 2.68 MB (148 modules inlined, no assets, no fetches), `.mp4` 829 KB (1120×480,
  ×2 nearest, h264), `.gif` 501 KB (560×240, ×1), `.png` 85 KB, `@2x.png` 120 KB (exact nearest ×2 of the 1×).
- `shot.mjs release/windmill-meadow.html --strict`: 0 console errors, 0 exceptions, 0 failed requests, 0 GL errors.
- Look rounds: 19 (log in `shots/LOG.md`); all look items ticked; open at handover: none. Two round advices remain
  by choice: the sky's widest band (3.8 % one tone) and the per-clip figure hints on the washing / bird boxes
  (no masks; they read on the lit frame).

## Shortfalls (honest)

- **The sails are face-on** in the picture plane: a turning part cannot foreshorten, so the sail disc is a flat
  cross, not an ellipse (the brief's "turning part" is kept; the perspective is not).
- **The sails' ground shadow does not turn.** `castOnGround` is baked once, from the sails' t = 0 pose. It merges into
  the mill body's long shadow band, so the static part is hard to see, but it is not the true moving shadow.
- **Cloud shadows and the gust sheen are fx veils**, drawn on one depth band each — the two places where light is
  drawn rather than computed. The engine's cloud cookie cannot drift inside a seamless loop (`env.loop` freezes it).
  The cloud shadows and the wisps come and go in place while drifting 20–40 px; they do not cross the whole valley.
- **Rim light is subtle.** The rim plane is there on every left silhouette, but against the bright golden haze it
  separates by a thin line only; a stronger rim turned into an outline round the whole crown and was dropped.
- **The sky's top bands are wide and flat** (one tone holds 3.8 % of the frame; the round's advice says 2.5 %): kept
  on purpose for "a sky in wide bands".
- **The crown sways by row warps**, so at 1–2 px offsets its rows shear a little rather than the clumps moving as
  bodies.
- **No miller or dog** (optional in the brief; not attempted — they would sit at ~10 px, under the size floor).
- The birds are 9 px silhouettes with two tones; they read as birds at 1× but carry no more form than that.

## Not verified

- Playback in browsers other than headless Chromium (hardware WebGL2), and on slow GPUs; frame-time was not profiled.
- Opening the single file from `file://` (it was checked served over http; it has no fetches or external URLs).
- The MP4 / GIF were checked by the recorder's motion map, seam and determinism checks, not watched end to end in an
  external player.
