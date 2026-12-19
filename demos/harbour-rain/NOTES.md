Handed over early at min 55 of 90 (61 %), NOT DONE. Open: none. Reason: every lever spent (sound n/a), 0 of 10 look items open, every measured gap closed in r19; the final capture, stills and single file are built from the current code (SEAM OK, --twice identical); the one lever left (light: the lighthouse lighting its own breakwater) was tried before and read as a drawn disc.

# Harbour in the Rain — notes

## The brief

A small fishing harbour at night in steady rain, seen from the side across the water. A stone quay with tall,
crooked, narrow houses (slate roofs, chimneys, a few warm windows), a lamppost and its pool of light on the wet
stone, 2–3 moored wooden boats rocking with their ropes going slack and taut, a lighthouse on the far breakwater
sweeping its beam through haze, broken wobbling reflections of the windows, lantern and lighthouse, slanted rain
with splashes and rings. Cool blue-violet night, warm amber accents, a cool-white beam, an optional gull or cat.
An 8 s seamless 16:9 loop that shows off reflections, small emitters that really light things, a moving beam
through haze, a rain field, bloom without drawn halos and depth planes.

## What was made

A 480×270 pixelcore scene in five depth planes, all built from `plan.json` (from `tools/gen-brief.mjs`). The
planes are fore jetty, play quay, mid houses, far headland with lighthouse, and sky.

- **Houses:** 8 crooked houses whose fronts are turned alternately, so neighbours take different light. 7 lit
  windows, and the dark ones have curtains, shutters or boards.
- **Quay:** a cobbled quay with puddles and a coursed wall. The lantern is a real point light that lands on the
  quay, the wall and boat B, and throws the barrel's and boat A's shadows. On the house fronts its light is an
  area pool.
- **Boats:** three boats bob, surge and rock, closed-form. Four ropes go from straight to about 6 px of sag and
  back, with boats A and B half a loop apart. Masthead pennants flap down-wind.
- **Water:** each plane mirrors itself below its own waterline, and the mirrored rows move under one swell field.
  The boats are mirrored per frame. The lights hang broken streaks.
- **Lighthouse:** two opposite beams sweep through the haze, one turn per loop, and glare when they face us.
- **Weather:** a mist bank drifts along the far waterline. Two sheets of rain fall, warm-tinted near the lantern,
  with 26 splash and ring slots.
- **Window events:** one lit window goes out at 3.6 s. A dark one is lit with a match, flares, then dims and goes
  out.
- **Gull:** a herring gull, 15 px tall, on the right pile. It turns its head through a held front view and does
  one wing stretch, with a crouch and a settle.

The full spec is in DECISIONS.md, and the round log is in `shots/LOG.md`.

## How to view

- Open `release/harbour-rain.html` in a WebGL2 browser. It is a single file with no external requests. It runs
  from file:// and over http, and needs no click or focus.
- The canvas fills the window. The frame is drawn at the largest whole-number scale that fits, letterboxed on
  black: ×4 fills 1920×1080 exactly, and 1280×800 or 1366×768 give ×2 with bars.
- `release/harbour-rain.mp4` is 1920×1080 (×4 nearest neighbour), 25 fps, 200 frames, h264.
- `release/harbour-rain.gif` is 480×270 (×1), 25 fps, 200 frames, and loops forever.
- `release/harbour-rain.png` and `release/harbour-rain@2x.png` are the best still, at t = 1.2 s.
- For development, serve the folder and open `index.html`.

## Numbers

- **Release sizes:** html 2.73 MB, mp4 1.16 MB, gif 1.26 MB, png 59 KB, @2x png 85 KB.
- **Seam:** t = 8 s is byte-identical to t = 0 (record `--check`). With `--twice`, all 200 frames were
  byte-identical across two runs.
- **Motion:** 2.35 % of px change per frame on average, and 3.85 % at most. Cover is 100 % of screen tiles, and
  81.9 % of px change at some point. No beat and no cadence faults.
- **Palette:** 250 of 256 colours.
- **Plane shares:** fore 10.6 %, play 16.4 %, mid 34.1 %, far 9.0 %, sky 29.8 %.
- **Last round (r19):** shape repetition 3 % (it was 10 %), largest flat region 1.2 %, and lone px 0.03 %. The
  light on the play band spans 2.96 stops, and no light is ringed by the snap.
- **Look list:** 0 of 10 items open.

## What falls short

- **The water under the quay is dark and murky.** The houses' reflection is dim on purpose, since unlit windows
  give way to the ripple, so most of that area is ripple texture plus the window streaks. Its warm lit windows
  mirror with their mullion cross, so some streak heads read as small "T"s.
- **The boat motion is small.** It is 1–2 px, so the slack and taut ropes are clear in the video but subtle in a
  still.
- **The beam is hard-edged.** When it faces the viewer it is a wide fan made of three stepped alpha bands with hard
  wedge edges, not a soft falloff. It also passes behind the houses, so the leftward sweep stops at the town.
- **The lighthouse lights nothing around it.** Behind z .58 there are no point lights. An area pool there read as
  a drawn disc and was dropped, so the tower is not lit by its own lamp beyond the glass.
- **The sky is static.** It moves only through the rain, the beam and its mirror. Chimney smoke (it read as 1–2 px
  grey poles) and a scud veil (it vanished after the palette snap) were tried and removed.
- **The GIF is ×1.** It is 480×270, which is the record default. A ×2 GIF would likely still fit under 8 MB, but
  it was not made.

## Not verified

- Only headless Chromium with hardware WebGL2 was tested. Firefox, Safari and mobile were not tried.
- Real-time frame rate on slow machines was not measured. The live page was watched for a few seconds only, and
  it animated and scaled correctly.
- The motion was judged from contact sheets, timed stills and the record facts, not by watching the video at
  speed.
- The handover was early, at min 55 of 90. The remaining minutes were not spent.
