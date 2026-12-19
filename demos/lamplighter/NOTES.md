Handed over at min 74 of 90 (82 %), CAPTURE NOW. Open: 1 (walks-through it stops at x 432 for 20 ticks with the direction held, the world is 2400 px wide).

# The Lamplighter — notes

**Brief.** A side-scrolling platformer about light. A hooded lamplighter carries a real moving flame on a pole through
a flooded undercroft at night: arches, vaults, stairs, broken walkways over still black water that reflects, drips,
hanging chains, far arches in cold haze. Walk into each of the 7 unlit iron lamps to light it. It flares, then stays
lit and warms the stone and the water. When all are lit the great door glows open and "ALL LAMPS LIT - TIME m:ss"
shows. There are no enemies and no death: if you fall in the water you come back on the last ledge. Cold blue-grey
stone and black water, with a warm amber accent that spreads as you go.

## What was made

- `index.html` + `main.js` + `level.js` + `engine/` (a copy of the pixelcore engine, not edited). `plan.json` (from
  `tools/brief.mjs` → `brief.json` → `refkit plan`) gives the planes, shapes and light. `DECISIONS.md` is the spec
  as built.
- `release/lamplighter.html`: the single-file build (everything inlined, no network).
- `release/lamplighter.mp4`: the whole attract run at 30 fps with the HUD, nearest-neighbour ×4 to 1920×1080.
- `release/lamplighter.gif`: an 11 s excerpt of the same capture (16–27 s), 480×270, 30 fps.
- `release/lamplighter.png` (1×, 480×270) and `release/lamplighter@2x.png` (nearest ×2): mid-run, 5 of 7 lamps lit.

## How to play

Click the game first so it has keyboard focus. That click also allows sound: the synth stays silent until the first
key press.

- The start screen says "LIGHT EVERY LAMP" and lists the keys until you first move.
- **Move:** ← → or A D. **Jump:** Space, W or ↑. Jumps have coyote time (.11 s) and a jump buffer (.12 s).
- **R:** restart (lamps go dark, the timer resets).
- URL params: `?demo=1` is the attract mode. The autopilot plays from the start to the door, lights every lamp, then
  starts over 7 s after the finish. `?x=1200&lit=3` starts at x with the first n lamps already lit (for stills).
  The engine's own params also work: `mute=1` (no sound) and `nohud=1` (no HUD).

## Numbers that matter

- Frame 480×270. It is drawn at the largest whole-number scale that fits the window and letterboxed: ×2 at
  960×540 or 1280×800, ×4 at 1920×1080. The page fills the window.
- Level: 2400×270 px, 5 screens wide, 8 px tiles. It has 9 quays, walkways and stepping stones, 3 stairs, 2 raised
  walks on arches over the water and 5 water gaps. The great door is at x 2312.
- Lamps: 7 (3 on posts, 3 on wall brackets, 1 hanging under the bridge arch). Each is a real point light: radius
  124 px, intensity 1.5, flame model. Each has a warm spill on the back wall, a streak on the water and a flare when
  it catches.
- Lights: a weak cold key (azimuth 125, elevation 40) plus a dark fill (.24 near). The 7 lamps are as above. The
  hero's flame is a point light (radius 66, intensity .7) with held flicker steps. Flares and the door glow are
  added on top. Cold haze goes from .14 (back wall) to .64 (far arches).
- Autopilot run (`?demo=1`): all 7 lamps are lit at 22.98 s (the card reads TIME 0:22). It reaches the door at about
  25 s and loops at 30 s. The MP4 is 29 s (870 frames at 30 fps): the whole run plus the finish card.
- Palette: 197 of 256 colours. Every frame is snapped to it.
- Life: 33 live kits. There are 7 hook chains that sway and ring when brushed and 4 long chains in the fore plane.
  There are 3 bat roosts that scatter from the light, plus bats wheeling in the back-wall and second-arcade planes.
  The haze rows drift. Drips ring the water surface. The water has ripples and a splash.
- Single file: 2.72 MB (149 modules inlined, no assets).

## Shortfalls (honest)

- **The `walks-through` look item stays open on purpose.** The water gaps are real gaps, so holding → alone drops
  the hero into the first one at x 400, and he respawns. The check wants a level you can cross by holding one
  direction. That conflicts with the brief's broken walkways, so I did not game it.
- **The GIF is an excerpt, not the whole run.** At 30 fps and 480×270 the whole 29 s run came out at 24 MB as a GIF.
  The scrolling camera and dark textured stone compress poorly. So the GIF is the last 11 s (16–27 s), cut from the
  same capture's frames: lamps 5–7, the door opening and the finish card. It was encoded with ffmpeg the way
  record.mjs encodes (a palette from the clip, no dithering). The MP4 has the whole run.
- **The stone walls do not move.** The round still reports the back wall, the second arcade and the far arches as
  still masses. They are masonry, so their life comes from movers in front of them: bats, haze drift and chains.
- **The legs are hard to read.** They are mostly under the robe. The final capture measures them as lost in 70 %
  of run samples and in every apex and fall sample, and 44 of the 77 run samples show less than half the leg px.
  Making them warm leather did not move that number. The head, hood, cloak, pole and flame do read; the head is
  lost in only 3 of 8 rise samples, against the lit stone.
- **Lighting the last lamp is one big light change.** It flares and opens the door glow in the same tick, so about
  30 % of the frame re-tones over 4 frames. It is meant as the climax, but it is a hard jump.
- **The water is a mirror, not a lit surface.** Its plan region was dropped from the two-values check because the
  water only reflects (with lamp streaks), so it has no lit side and shade side of its own.
- **The fill is deliberately dark (.24).** plan-check flags it as an advisory. I kept it so the lamps are the light.

## Not verified

- **Sound by ear.** It renders offline with no errors: 255 audio calls in 8 s of the demo, peak −12.3 dBFS. I never
  listened to the balance or the timbre.
- **Performance on other machines.** On this machine (headless Chrome, hardware WebGL2 on an RTX 3080) the
  single file is ready about 5.9 s after navigation: it parses 2.7 MB and bakes the planes on the main thread
  (the bake alone is about 1.4 s), and nothing is drawn until then. After that it holds 60 fps (p99 16.8 ms, no
  long tasks). Slower GPUs, integrated graphics and phones were not measured.
- **Gamepad, touch and mobile layouts.** Only the keyboard was tested, through real key events in headless
  Chrome: click gives the canvas focus, → runs, Space jumps, a lamp lights on contact, R restarts, and D and W work.
- **Browsers other than headless Chrome (WebGL2).** Not tested.
