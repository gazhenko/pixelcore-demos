<img src="assets/icon.svg" width="64" height="64" alt="">

# pixelcore demos

A playable game and three seamless loops made with [pixelcore](https://github.com/xikhar/pixelcore), an Agent Skill
that ships a zero-dependency WebGL2 engine for lit, layered pixel art. Nothing here is a sprite sheet or a pre-drawn
bitmap. Every surface is composed from a shape, a form and a material. The light is computed each frame and snapped
to a palette: lamps, cast shadows, reflections, haze, light through leaves, bloom.

**Watch them:** serve this folder and open [`index.html`](index.html), the showcase page. It plays the recordings and
can start any demo live in the page. Each `demos/*/release/*.html` is also a single self-contained file (about
2.7 MB, no network) that runs on its own in any browser with WebGL2.

```sh
python3 -m http.server 8000      # then open http://localhost:8000/
```

---

## The Lamplighter: a playable platformer about light

![The Lamplighter: the autopilot lights the last lamps and the great door opens](demos/lamplighter/release/lamplighter.gif)

A hooded lamplighter carries a real, moving flame through the flooded undercroft of an old city. Every lamp you
touch becomes a point light for the rest of the run, so the stone and the black water warm up behind you as you go.
Light all seven and the great door opens.

- **Play:** open [`demos/lamplighter/release/lamplighter.html`](demos/lamplighter/release/lamplighter.html) and
  click it for focus. <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> move; <kbd>Space</kbd>, <kbd>W</kbd> or
  <kbd>↑</kbd> jump; <kbd>R</kbd> restarts. Jumps have coyote time and a jump buffer, and falling in the water puts
  you back on the last ledge.
- **`?demo=1`** is an attract mode: the autopilot plays the level and lights every lamp. `?x=1200&lit=3` starts
  partway with lamps lit; `mute=1` and `nohud=1` also work.
- **Specs:** 480×270, 5 screens (2400 px), 7 lamps, each a real point light; the hero's flame is a light too. A near
  plane and three arcades behind recede into cold haze, each with its own parallax. Chains sway, bats scatter from
  the light and drips ring the water. Palette 197 of 256 colours; 60 fps after a ~6 s load.
- [MP4 of the whole run](demos/lamplighter/release/lamplighter.mp4) (29 s, 1920×1080); the GIF above is its last 11 s.
- **Shortfalls:** the hero's legs are mostly lost under the robe; lighting the last lamp re-lights 30 % of the frame
  in four frames; the far walls themselves never move. [Notes](demos/lamplighter/NOTES.md)

## Kelp Cathedral: an 8 s portrait loop

<img src="demos/kelp-forest/release/kelp-forest.gif" width="405" alt="Kelp Cathedral: sun shafts through a kelp forest, a fish school turning">

Sun shafts slant down from a rippling surface, and the giant kelp glows amber wherever a shaft passes through a blade
(a translucent material lit from behind, not painted). One swell sways every column, the far planes a beat behind. A
school of 40 fish turns twice per loop, flashing as it turns, and the caustic net on the rocks comes from the same
three waves as the surface.

- 270×480 (9:16), 8 s, the seam byte-identical; 6 depth planes, 15 kelp columns on 5 surge fields; palette 196.
- [Single file](demos/kelp-forest/release/kelp-forest.html) ·
  [MP4](demos/kelp-forest/release/kelp-forest.mp4) · [still](demos/kelp-forest/release/kelp-forest@2x.png) ·
  [notes](demos/kelp-forest/NOTES.md)
- **Shortfalls:** the caustics are a fine shimmer on the dark boulders, not bold cells; at 5×2 px the fish read as
  a school of slivers rather than as individual fish.

## Harbour in the Rain: an 8 s loop

![Harbour in the Rain: a lantern-lit quay, a lighthouse beam sweeping, reflections in the water](demos/harbour-rain/release/harbour-rain@2x.gif)

A lantern lights the wet cobbles and throws real shadows from the barrel and the boat. Seven lit windows and the
lighthouse hang broken streaks in water that moves under a single swell. The lighthouse sweeps two beams through the
haze once per loop. One window goes out, another is lit with a match, and a gull on the piling stretches its wings
once.

- 480×270, 8 s, the seam byte-identical; 5 depth planes, 3 boats rocking with their ropes, 2 sheets of rain;
  palette 250.
- [Single file](demos/harbour-rain/release/harbour-rain.html) ·
  [MP4](demos/harbour-rain/release/harbour-rain.mp4) · [still](demos/harbour-rain/release/harbour-rain@2x.png) ·
  [notes](demos/harbour-rain/NOTES.md)
- **Shortfalls:** the water under the quay is dark and murky, the beam's fan has hard stepped edges, and the
  lighthouse does not light its own breakwater.

## Windmill at Golden Hour: an 8 s wide loop

![Windmill at Golden Hour: long shadows over a meadow, sails turning, gusts in the grass](demos/windmill-meadow/release/windmill-meadow@2x.gif)

A low sun behind the hill rakes long shadows across the meadow, and three hill planes fade into golden haze. A single
wind turns the sails in 40 held steps and rolls gusts across the grass. It also stirs the tree, the washing on the
line and the chimney smoke.

- 560×240, 8 s, the seam byte-identical; 6 planes, 19 % of the play plane in cast shadow; palette 212.
- [Single file](demos/windmill-meadow/release/windmill-meadow.html) ·
  [MP4](demos/windmill-meadow/release/windmill-meadow.mp4) ·
  [still](demos/windmill-meadow/release/windmill-meadow@2x.png) · [notes](demos/windmill-meadow/NOTES.md)
- **Shortfalls:** the sails are face-on with no perspective, and their ground shadow does not turn. The cloud
  shadows and the gust sheen are drawn veils, not computed light.

---

## How they were made

A Claude agent built each demo with the pixelcore skill from a one-paragraph brief, in under 80 minutes, all four in
parallel. Each followed the skill's process:

1. Write the frame spec before any code (`DECISIONS.md`).
2. Turn it into a plan, and get the plan lit and on screen.
3. Check the debug views: albedo, normal, light.
4. Build forms and materials, then add light one operator at a time, then motion.
5. Run timed look rounds that measure light by plane, flat regions, repetition and motion cover. Each demo's log is
   in `shots/LOG.md`.
6. Capture once, check the seam and determinism (two captures, byte-identical), and hand over.

Each `NOTES.md` opens with the hand-over line the skill printed. It also lists the numbers, what falls short and what
was not verified. The demos were checked in headless Chromium with hardware WebGL2 only.

## Layout

```
index.html                 the showcase page (recordings + live engines, one live at a time)
demos/<name>/
  release/                 what to look at: single-file .html, .mp4, .gif, .png and @2x.png
  index.html, main.js      the scene or game (plain ES modules; lamplighter also has level.js)
  engine/                  pixelcore engine v0.3.0, an unmodified copy
  DECISIONS.md             the frame spec, as built
  NOTES.md                 what was made, numbers, shortfalls
  plan.json, brief.json    the plan the page reads (tools/ generates it, where present)
  shots/LOG.md             the look-round log
LICENSE-pixelcore          the engine's MIT licence
```

## Changing a demo

The skill is installed locally at `.claude/skills/pixelcore/`, and git ignores it. To get it on a fresh clone, run
`npx skills add xikhar/pixelcore -a claude-code`. Then, from a demo's folder:

```sh
S=../../.claude/skills/pixelcore
node $S/scripts/serve.mjs --port 8840 --detach                 # live page at http://localhost:8840/
node $S/scripts/round.mjs --start --budget 30 --kind loop       # a fresh clock (round.mjs needs one), then look rounds
node $S/scripts/build-single.mjs index.html --out release/<name>.html
node $S/scripts/record.mjs index.html --out release/<name>.mp4 --seconds 8 --fps 25 --gif --twice --motion
```

Or ask Claude Code, with the skill installed, for a change in plain words.
