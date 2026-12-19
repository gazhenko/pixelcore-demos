
## round 01 · min 12/90 · vs the spec · shots/rounds/r01/sheet.png
- r01.1 window/lighthouse spill pools read as drawn halo discs on facades and sky -> lower area gain and size, lighthouse pool smaller
- r01.2 water reads as scanlines and the quay mirror as a dark slab -> fewer dropped rows, broken by the swell warp; sky in the gaps
- r01.3 near plane is flat black bars with ruled edges, far plane flat -> fore lit (fgLight), broken tops, 2-3 tones; headland/lighthouse forms; sky top band flat -> clouds

## round 02 · min 15/90 · vs the spec · shots/rounds/r02/sheet.png
- r02.1 windows were twins and houses too wide and upright -> per-house window size, shop and attic windows, curtains/shutters; 8 narrower houses leaning 3-5 px
- r02.2 window and lantern spills read as hard discs on the facades -> lower gain, bigger lantern pool, softer levels and wobble
- r02.3 open water a flat tone -> swell lines baked into the sky mirror, the sky band warped by the swell

## round 03 · min 17/90 · vs the spec · shots/rounds/r03/sheet.png
- r03.1 lighthouse washed out by 65 % haze and hulls flat -> haze to 55 %, a white tower with a red band, strakes painted on the hulls
- r03.2 lantern spill lit the air beyond the houses as a blob -> falloff .4 on the far planes; quay mirror too faithful -> smear, darker
- r03.3 the optional living thing was missing -> a gull on the near pile: looks to town, turns to sea, stretches its wings once a loop

## round 04 · min 20/90 · vs the spec · shots/rounds/r04/sheet.png
- r04.1 far plane flat (headland one tone) -> faceted headland and breakwater; far haze 55 %
- r04.2 reflections dropped whole rows: scanlines across the water -> gap near 0, broken by jitter, smear and the swell warp instead
- r04.3 lantern flicker boiled the lit stone through the palette -> steady cast light, the flame flickers on the glass in held steps

## round 05 · min 23/90 · vs the spec · shots/rounds/r05/sheet.png
- r05.1 upper houses modelled weakly (key too weak against fill) -> key .95, fill .28/.33
- r05.2 lighthouse band and tower form barely read -> red band shows now at 55 % haze
- r05.3 boats' shadows fall on the quay's mirror band -> left: dark there already, subtle
TICK sky-built (min 24/90): albedo view: sky layer painted with skyGradient in the plan's 7 sky tones, two decks of stepped rain cloud (cloudField) in 4 cloud tones; no env glow
TICK own-shadow (min 24/90): shadow view (shots/v13_shadow.png): only the boats, mast and ropes cast, short, down-right from the moon; nothing named is more than half dark
TICK ground-face (min 24/90): the quay wall is the only ground seen in section: 5.5 % of the frame, coursed stone with jittered blocks; its straight top edge is a built quay edge, broken by bollards, the lamp base, barrel, crate and pots
TICK cadence (min 24/90): record --check: SEAM OK byte-identical, no held-step cadence faults; every period divides 8 s (swell 3 waves/loop read at 5 Hz = 12 ticks / 5 frames at 25 fps, flame 5 Hz, rain wraps 5 and 7 times, splashes 8/16 per loop, beam 1 turn); no turning parts; no cloth

## round 06 · min 24/90 · vs the spec · shots/rounds/r06/sheet.png
- r06.1 the houses' mirror band was a flat image with no surface -> a rippled water plane on the mid layer (formRidged on a pitched plane), the houses tinted into it
- r06.2 far plane under 8 % in the plan -> its mirror below the breakwater doubles it (plane-shares 8.1 %)
- r06.3 window twins -> per-house sizes, shop/attic windows, curtains, shutters, boarded panes

## round 07 · min 25/90 · vs the spec · shots/rounds/r07/sheet.png
- r07.1 water mirror band one value -> ripple tilt .7: moonlit crests
- r07.2 far plane at the 8 % line -> headland raised 2-4 % of the height
- r07.3 nothing else open; next: life in the windows and splash read

## round 08 · min 26/90 · vs the spec · shots/rounds/r08/sheet.png
- r08.1 no depth air between the far shore and the water -> a mist bank on the far waterline (veilRect, drifting one noise wrap per loop)
- r08.2 the windows never changed -> one light goes out 3.6-6.4 s, a dim lamp downstairs lights 0.8-4.4 s, streaks follow
- r08.3 palette nearly full -> blockout spare 100 (156 plan colours, no snap warning)

COMPLETE (min 26/90): a complete working version exists. From here every round spends the time on the biggest difference or the next lever (process.md §9.1).

## round 09 · min 28/90 · vs the spec · shots/rounds/r09/sheet.png
- r09.1 [figures] the gull is the one figure: 15 px tall (resting animal floor 14), white breast/grey mantle/black tips/yellow beak, stands off the dark pile and the sky at 1x; it looks to town, turns to sea, raises its wings once a loop
- r09.2 OBJECTS advice: the copy at 8 %,70 % is the reflected house rows (a mirror, not a stamp)
- r09.3 nothing else measured open
SPENT figures (min 29/90): the gull reads at 1x on the lit frame (round reads-at-1x ok, record movers: gull moves 2 px+); a hand-drawn 15 px resting bird in 4 gull tones + ink, beak, legs; no other figures in the brief
  evidence: gap closed in r09: 1 figure(s) read on the lit frame

## round 10 · min 29/90 · vs the spec · shots/rounds/r10/sheet.png
- r10.1 [plain] lower-centre water: the mirrored houses repeated their unlit window grid in rows on one baseline -> what mirrors darker than the ripple gives way to it (only lit fronts and lit windows come through), jitter 3, smear 4, gap .1
- r10.2 chimney smoke (createPuffs on h1/h5 pots) read as 1-2 px grey poles at 1x, no lean -> removed
- r10.3 OBJECTS 2.4 % copy in the lower-left is the mirrored quay courses under the boats; left as is

## round 11 · min 34/90 · vs the spec · shots/rounds/r11/sheet.png
- r11.1 [plain] the lower-centre water no longer shows the unlit window grid on the lit frame: mirrored px darker than the ripple give way to it; objects copy 2.4 % -> 0 %, repetition 10 % overall (lower-centre 26 % is the albedo of the mirrored house rows, which the final hides)
- r11.2 light: boat A reads L 32 vs the plan's 23 because it sits in the lantern pool (intended: the lantern really lights it)
- r11.3 the page has no __px.life for the round's life row -> expose life.stats
SPENT plain (min 34/90): lower-centre: objects copy 2.4 % -> 0 %, repetition 10 % of 243 shapes (under 14 %); the mirrored unlit window rows give way to the ripple on the lit frame
  evidence: moved: the lower-centre: 42 % of its 19 shapes are one silhouette repeated 4 times or more, 53 % of them in rows on a shared baseline (r01) -> the lower-centre: 26 % of its 35 shapes are one silhouette repeated 4 times or more (r11); the gap is still open (the lower-centre)

## round 12 · min 36/90 · vs the spec · shots/rounds/r12/sheet.png
- r12.1 [timing] the gull's head snapped left/right and its stretch was one pose -> a held front view between turns (2.9, 6.6); crouch 4.8 (anticipation), half-up 5.0, the V held 5.2-5.4, half-down 5.4, wings land a px loose 5.6 (settle); all held in 0.2 s steps
- r12.2 [timing] the upstairs lamp switched on in one step -> a match flame 0.6, the wick flares 0.8-1.0, then turned down; it dims at 4.2 before it goes out at 4.4
- r12.3 the beam, rain and swell keep a constant rate: physical (a lighthouse turns at a fixed speed, rain at terminal speed); the boats ease on sines

## round 13 · min 37/90 · vs the spec · shots/rounds/r13/sheet.png
- r13.1 [timing] read on shots/gt_box-gull.png (9 moments): crouch, half, V, half, loose, front view all read at 1x; shots/win_t.png: match, flare, settled, out
- r13.2 the round frame does not show timing (0.00 % change at its t): the evidence is the --at sheets
- r13.3 next: the motion lever (rope slack/taut, boat rock) and a last look at light
SPENT timing (min 37/90): every action now has anticipation, a held key and a settle in 0.2 s holds: gull turn via front view, crouch-half-V-half-loose stretch, lamp match-flare-settle-dim (shots/gt_box-gull.png, shots/win_t.png)
  evidence: no number measures this lever: the reason stands

## round 14 · min 39/90 · vs the spec · shots/rounds/r14/sheet.png
- r14.1 [focal] the quay top in the lantern pool read as one flat warm band -> 22 baked puddle lenses (1-2 rows, 3-16 px) in the cobbles: a cool sheen outside the pool, a lighter glint inside it; marks now at three scales there (wall courses, windows and puddles, rain and splashes)
- r14.2 [focal] the lantern is the brightest value in the frame, the post and arm crisp 1-2 px darks against the lit fronts; the lighthouse lamp is the second accent
- r14.3 a lone warm px for the lantern's image in a puddle read as speckle -> removed (the per-frame streak carries it)
SPENT focal (min 39/90): the focal (lantern, its pool, the lit fronts round it) holds the strongest value contrast and three scales of marks after the puddles; regions all on plan (0 of 7 off)
  evidence: gap closed in r14: region quay wall: reads as planned (markSize 12.3); it was region boat A: marks read 39 units, the plan's cell makes 11.3 here: (1) the cell you built differs from the plan's: write the cell you built into plan.json's pattern.cell; (2) the form's du, dv scale the pattern in r01
SPENT light (min 40/90): light view (shots/ls_both.png): the lantern pool lands on the quay top, the wall and boat B's hull and throws the barrel's and boat A's shadows; no discs or rings in --view lightstops; the house shade sides keep their facings; window spill is soft area light, the beam a veil from the engine
  evidence: gap closed in r14: region boat A: reads as planned (L 32.4); it was far: its light spans 0.4 stops but its albedo 5.0: the shade looks painted in (darkened albedo, not light) in r02

## round 15 · min 41/90 · vs the spec · shots/rounds/r15/sheet.png
- r15.1 [motion] nothing hung in the wind -> a pennant at each masthead streams down-wind with the rain and flaps in held 0.2 s steps (4 frames, a hashed skip so it never metronomes), carried by its boat's bob and surge
- r15.2 [motion] a mover on every plane: sky (cloud reflection warp, rain), far (beam, mist bank, lighthouse streak), mid (window lamp events, mirrored rows under the swell), play (boats, ropes, pennants, splashes), fore (near rain sheet over the piles); motion cover 100 %, seam byte-identical
- r15.3 no actor to react to in a still loop: reaction is the lamp that answers the dark window (one goes out as another is lit)
SPENT motion (min 41/90): every plane has its own mover (cover 100 % of tiles, every mass over 8 % changes), the boats rock and their ropes slack and tighten, pennants flap down-wind, the gull acts with anticipation and settle; SEAM OK byte-identical
  evidence: gap closed in r15: 8 live kit(s); it was no life manager: the page has no __px.life (createLife, then window.__px.life = () => life.stats) in r01

## round 16 · min 43/90 · vs the spec · shots/rounds/r16/sheet.png
- r16.1 [framing] the near jetty was a flat dark band and three dark posts -> the planks' top edge mirrors the sky in broken runs and each pile keeps a thin cool sheen down its harbour side in runs of 4 rows (a little emissive: the near plane's light is too low to lift it)
- r16.2 [framing] the fore ink stays out of the action: left piles 0-8 %, right pile 93-100 % (the gull's perch), planks the bottom 4-5 %
- r16.3 the boat A pennant is small against the dark house fronts; it reads in motion more than in the still
SPENT framing (min 43/90): the near piles and planks are lit form at z .22 with wet edges (broken sky sheen on the plank tops, cool runs down the piles' harbour sides), 13 % of the frame, out of the action; dead dark blocks 9 % (gap closed)
  evidence: gap closed in r16: dead dark 8×8 blocks 9 %; it was plane-shares — the near plane holds 8.2 % (10 to 20 %); a flat block of a near shape is one tone: 1.2 % of the frame at 21,167 (70x103), #03040c, and 1 more (each near shape, and each block of one, by itself: 2 to 3 tones); 94 % of the near plane's edge is ruled (straight runs of 34 px or more; 60 % at most): each plane behind the play plane shows 8 %+ of the frame; sky plus play plane 85 % at most; a near plane of 10–20 % in 2–3 tones, edge broken (ref.mjs primitives 4) in r01
SPENT sound (min 43/90) n/a: a silent looping GIF/MP4/HTML deliverable: no audio in the brief
  evidence: n/a: does not apply to this brief (not checked)

## round 17 · min 45/90 · vs the spec · shots/rounds/r17/sheet.png
- r17.1 [plain] a drifting scud veil in the upper sky was tried: invisible after the snap at alpha .32 and a speckle risk -> dropped
- r17.2 boat A's red pennant vanished on the dark fronts -> pale (white ramp); C keeps red against the haze
- r17.3 safety capture done (SEAM OK, --twice identical, GIF 1.26 MB x1); single file 2.73 MB renders the same frame as index.html; live at 1280x800 / 1366x768 it is x2 letterboxed, at 1920x1080 x4 full

## round 18 · min 49/90 · vs the spec · shots/rounds/r18/sheet.png
- r18.1 [plain] the lower-centre (water under the quay) is still the largest measured gap: 26 % of its shapes are the mirrored house rows in the albedo -> try 2 px reflection rows with jitter 3 (slivers, not rectangles)
- r18.2 ropes slack/taut was too subtle at 1 px surge -> boats A and B surge 2 px: the ropes go from straight to ~6 px sag and back, A and B half a loop apart
- r18.3 boat A pennant pale; reads at 1x now as a small light flag at the masthead

## round 19 · min 51/90 · vs the spec · shots/rounds/r19/sheet.png
- r19.1 [plain] 2 px reflection rows under the quay: repetition 10 % -> 3 % of 235 shapes, the lower-centre no longer named; the water reads the same at 1x, a little more broken
- r19.2 every measured gap is closed (all negative in r19): plain, framing, light, figures, focal, motion
- r19.3 next: the final capture, stills, single file, notes
SPENT plain (min 52/90): repetition 3 % of 235 shapes (was 10 %, lower-centre 26 %): 2 px reflection rows with jitter 3 under the quay; largest flat 1.2 % (limit 2.5 %)
  evidence: gap closed in r19: one flat region of 1.2 % of the frame; it was the lower-centre: 42 % of its 19 shapes are one silhouette repeated 4 times or more, 53 % of them in rows on a shared baseline in r01

HANDOVER EARLY (min 55/90, 61 %): every lever spent (sound n/a), 0 of 10 look items open, every measured gap closed in r19; the final capture, stills and single file are built from the current code (SEAM OK, --twice identical); the one lever left (light: the lighthouse lighting its own breakwater) was tried before and read as a drawn disc
