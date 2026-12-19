
## round 01 · min 14/90 · vs the spec · shots/rounds/r01/sheet.png
- r01.1 kelp albedo is already golden, so lit and unlit kelp read alike (no amber-in-shaft vs olive-in-shade) -> greener olive ramp, body 3, let transl x warm key make the amber
- r01.2 floor reads as dark mush, caustics invisible, near plane only 6.9 % -> stronger caustic contrast in the darkness map, lighter rock tops, a dark fore rock bottom-left + wider fore kelp
- r01.3 bg3 flat (23 % normals) and under 8 %, far blades repeat -> relief form on bg3, more and wider far columns, wider blade size range; fish too pale -> countershaded darker backs, brighter flash

## round 02 · min 17/90 · vs the spec · shots/rounds/r02/sheet.png
- r02.1 kelp lit and unlit still alike: fill too high -> dark 1, darkAmbient .45 (shafts now part olive from amber)
- r02.2 bg1 under 8 % -> a third bg1 column in the centre gap
- r02.3 cadence: warp at 10 Hz, light steps at 5 -> warp hz 5, slow fx held at 5 Hz

## round 03 · min 22/90 · vs the spec · shots/rounds/r03/sheet.png
- r03.1 fish-school box is the whole path, so its ends hold no fish -> boxes() returns the school's own bbox now
- r03.2 caustic net on the rocks reads as a regular zigzag weave -> three warped line sets at 60 degrees, squashed for the grazing floor
- r03.3 rubble crest catches light as a line along the floor -> acceptable now that it is broken; watch it

COMPLETE (min 25/90): a complete working version exists. From here every round spends the time on the biggest difference or the next lever (process.md §9.1).

## round 04 · min 25/90 · vs the spec · shots/rounds/r04/sheet.png
- r04.1 the floor is the dimmest, least lit part though the shafts land on it -> soft landing pools where three shafts meet the floor, moving with them
- r04.2 the two play columns are twins standing straight -> lean them toward each other into a nave under the canopy
- r04.3 urchins vanish on the dark rock -> larger, a step lighter, more gloss
TICK sky-built (min 25/90): the water is the sky layer: skyGradient in 13 tones top-bright to deep teal with a glow under the sun, dithered seams; the surface band above it is repainted each frame from the ripple function; no cloud masses in a water column
TICK ground-face (min 25/90): no ground in section: the floor is three relief boulders (cells + grain, coralline lumps) over a lumpy rubble band whose top edge is scalloped and broken, 16 % of the frame, its upper half under the caustic net
SPENT figures (min 25/90): the only animals are a school of 6 px fish in the middle distance: a swarm of tiny far figures (6 px floor), closed-form, countershaded, flashing on the turn; the lit check reads it (edge 100 %, sep 0.24)
  evidence: gap closed in r04: 1 figure(s) read on the lit frame; it was reads-at-1x — 1 of 1 box does not stand off what is behind at 1×: fish-school (its centre): each person, animal and named prop reads by silhouette at 1×: a body plan at its size floor, acting, moving 2+ px; parts sized from one unit (ref.mjs translate 4) in r01

## round 05 · min 26/90 · vs the spec · shots/rounds/r05/sheet.png
- r05.1 lit-through kelp reads yellow-olive, not amber -> warmer KELP top anchors, key [1,.77,.46] x2.0, sun.face .3 so more of the key goes through the blades
- r05.2 the play rubble band took the rim as a ruled light line across the floor -> dropped it; the floor between boulders is bg1's cobble band (stones of many sizes, no crest)
- r05.3 focal: the main shaft lands at kelp B's foot -> move the bubble crack into that shaft so the bubbles rise through the brightest light; 40 fish
TICK cadence (min 29/90): record --check at 25 fps: CADENCE OK, every region moves in held steps of 5 frames (sway warps, shaft drift, darkness map and plankton all on one 5 Hz grid); SEAM OK byte-identical at t = 8
SPENT timing (min 29/90): no actions in this loop: the motion is a swell (sine, 1 + 2 cycles per loop) that eases by itself; the stalks follow through as a wave travelling up them (phase lag with height and plane); the school eases into each turn on a sinusoidal path and the front turns first
  evidence: no number measures this lever: the reason stands

## round 06 · min 32/90 · vs the spec · shots/rounds/r06/sheet.png
- r06.1 lamp-ramps: kelp and rock under a landing pool snapped to a pale water tone -> kelp, rock and crust mixed under the pool core, alone and over half the key
- r06.2 the light view: pools land at the shafts' feet, the shafts cross the play kelp as lit diagonals, the floor carries the caustic net
- r06.3 nothing else measured open

## round 07 · min 33/90 · vs the spec · shots/rounds/r07/sheet.png
- r07.1 the floor read as three equal humps with kelp B's holdfast floating over a gap -> boulders of different build (a tall angular one, a low wide one, a stone in front), kelp B's foot set on the middle boulder
- r07.2 urchins vanished in the dark rock or floated off it -> lighter violet ramp, larger, set on the boulder tops near the landing pools
- r07.3 fore kelp a dead black curtain -> body 4 like the play kelp so it lights through where the shaft crosses its crown
SPENT light (min 34/90): the light view alone shows the structure: bright under the surface falling to the floor, the shafts as lit diagonals across the play kelp, three soft pools where they land (no core, no rings), the caustic net on the rocks; far planes keep the key and take the haze
  evidence: gap closed in r07: region far-kelp: reads as planned (L 62.6); it was lamp-ramps — an area of 21 px at 183,433 (12x9), inside lamp 2's radius, changes hue at the palette snap: it snaps to #d6f4dc; a glow over a formed plane behind was not read for rings (7267 px with a normal inside a lamp's radius: a band there can be the form's own): the palette holds each material in a lamp's radius mixed to its full strength, and key plus lamp where both land; lamp bodies emissive 90–130; lights.dither .02 at most (ref.mjs light 14) in r06

## round 08 · min 35/90 · vs the spec · shots/rounds/r08/sheet.png
- r08.1 kelp sway of 3 px at a 420 px column hardly reads in the loop -> swell amplitude 6 / 5 / 3 / 2 / 1 px from fore to bg3
- r08.2 the two play warps lifted overlapping rects (the nave crowns cross) -> each layer split at the midpoints between its columns
- r08.3 shaft shimmer stepped 14 % of a band at once -> 10 %, still 3 levels at 5 Hz

## round 09 · min 37/90 · vs the spec · shots/rounds/r09/sheet.png
- r09.1 focal: kelp B's holdfast was a flat dark disc at the brightest spot of the floor -> haptera, root-like grips over the rock, lit by the pool
- r09.2 bg1 holdfasts took the haptera too and hung over the water -> play plane only
- r09.3 the crest of the focal boulder is crust and urchin, bubbles leave the dark crack: holds

## round 10 · min 38/90 · vs the spec · shots/rounds/r10/sheet.png
- r10.1 [light] caustic net now driven by the surface's own three travelling waves (WAVES: surface band height = their sum, floor net = their crests, bent by the next wave); one source for ripples and caustics
SPENT focal (min 38/90): the focal is the main shaft's landing at kelp B's foot: the strongest warm-on-dark contrast of the floor, haptera, crust lumps, an urchin, the bubble crack and the pool, three scales of marks there; the busy crops are rock under the caustic net
  evidence: no number measures this lever: the reason stands

## round 11 · min 50/90 · vs the spec · shots/rounds/r11/sheet.png
- r11.1 [motion] whole-shaft strength steps made a PULSE (11 % of the frame every 0.2 s): shafts now hold strength, shimmer at their edges on frame 1, the caustic net steps on frame 4, sway on 0 -> no PULSE, CADENCE OK, SEAM OK, max step 7.2 %
- r11.2 [motion] the school and the bubble column now ride the kelp's own surge (one shared surge(x,y,t,lag) for warps, fish x, bubble lean): one cause for every mover
- r11.3 [light] the floor's caustic net is faint at 1x on the dark boulders (busy 2 crop): it reads as a fine shimmer, not bold cells; lever light, left as is (bolder cells fought the coralline crust)
SPENT motion (min 51/90): one surge field drives every warp (phase by depth and height), the school and the bubble lean; shafts drift and shimmer at their edges; caustics and surface band share three travelling waves; every plane moves (cover 99 %), cadence even, no pulse
  evidence: gap closed in r11: 20 live kit(s); it was cadence — steps of 4, 5, 5, 5, 5, 5, 5, 5 frames in the 672 tiles round 138,240 (4.97 frames a step); even at 4 frames a step (50 steps in the clip's 200 frames) or 5 frames a step (40 steps in the clip's 200 frames): every period divides the loop; a turning part takes whole frames per step; pinned thin cloth is wave cloth; a mover in baked shade is lifted from it (ref.mjs motion 3) [measured on an earlier build: run the check again] in r03
SPENT plain (min 51/90): largest flat region 0.64 % of the frame; the open water between columns is crossed by shafts in two or three value steps and backed by bg kelp a step off the haze (calm crop @60,323)
  evidence: gap closed in r11: the sky plane (middle-left): 9 % of its 117 shapes are one silhouette repeated 4 times or more; it was plane-shares — bg1 5.6 % of the frame (a plane behind the play plane: 8 % or more): each plane behind the play plane shows 8 %+ of the frame; sky plus play plane 85 % at most; a near plane of 10–20 % in 2–3 tones, edge broken (ref.mjs primitives 4) in r02
SPENT framing (min 51/90): near kelp column at z .22 on the right (lit form, 15 % of the frame, out of the action) and the near rock bottom-left at z .23 with its coralline crust; no outline, no flat dark band
  evidence: gap closed in r11: dead dark 8×8 blocks 0 %; it was plane-shares — bg1 8.0 % and bg3 6.9 % of the frame (a plane behind the play plane: 8 % or more); the near plane holds 6.9 % (10 to 20 %): each plane behind the play plane shows 8 %+ of the frame; sky plus play plane 85 % at most; a near plane of 10–20 % in 2–3 tones, edge broken (ref.mjs primitives 4) in r01
SPENT sound (min 51/90) n/a: a silent loop: the deliverables are a GIF/MP4 and a showcase page that must play without a click; the brief asks for no sound
  evidence: n/a: does not apply to this brief (not checked)

## round 12 · min 54/90 · vs the spec · shots/rounds/r12/sheet.png
- r12.1 [light] floor: the caustic net was faint at 1x on the dark boulders; cells now larger (surface coords x .48, y .72) and lines thicker (.13 / .26): the net reads on the middle and right boulders at 1x without fighting the crust; floor: done
- r12.2 [plain] the sky plane's repeated silhouettes (9 % of its shapes, middle-left) are the surface-band ripple cells and the bg kelp blades seen through the water: one recipe on purpose, varied per column by seed; left
- r12.3 [motion] check after the change: SEAM OK, CADENCE OK, no PULSE, max step 7.2 % (the sway's comb, 6.8 %)
SPENT framing (min 56/90): re-checked r12: the near column (z .22, ~15 % of the frame, right edge) frames the scene as lit form with key-lit blade edges, its crown closing the top-right corner; the near rock bottom-left sits under the big boulder; out of the action, no flat dark band; nothing to add without crowding the floor
  evidence: gap closed in r12: dead dark 8×8 blocks 0 %; it was plane-shares — bg1 8.0 % and bg3 6.9 % of the frame (a plane behind the play plane: 8 % or more); the near plane holds 6.9 % (10 to 20 %): each plane behind the play plane shows 8 %+ of the frame; sky plus play plane 85 % at most; a near plane of 10–20 % in 2–3 tones, edge broken (ref.mjs primitives 4) in r01

## round 13 · min 57/90 · vs the spec · shots/rounds/r13/sheet.png
- r13.1 [light] shafts shimmer at their reach too: each of the 3 nested bands' ends flickers ±3.5 % along the light on the shafts' frame; only the band ends re-tone (check: SEAM OK, CADENCE OK, no PULSE, max step 7.2 %)
- r13.2 [figures] at 1x the fish read as pale slivers more than as silver fish with dark backs: the back tone sits close to the water behind; the school reads (edge 98 %, sep .29) and flashes on its turns; left as is
- r13.3 [framing] near column right and the near rock bottom-left hold the frame (15 %); nothing open
- r13.4 [figures] fish now countershaded harder: back in the darkest fish tone over the silver belly, a lit flank px and a bright head: they read as fish with dark backs, not pale slivers (crop t 3.0 at 6x)
SPENT figures (min 59/90): the school: 40 countershaded fish (dark back, silver belly, lit flank, bright head) on one closed figure, compressing and flashing their flanks as the turn ripples front to back; reads at 1x (edge 98 %, sep .29); a fish is 5x2 px, no room for more parts
  evidence: gap closed in r13: 1 figure(s) read on the lit frame; it was reads-at-1x — 1 of 1 box does not stand off what is behind at 1×: fish-school (its centre): each person, animal and named prop reads by silhouette at 1×: a body plan at its size floor, acting, moving 2+ px; parts sized from one unit (ref.mjs translate 4) in r01

## round 14 · min 60/90 · vs the spec · shots/rounds/r14/sheet.png
- r14.1 [figures] the urchins were violet blotches lost in the crust at 1x: now a bigger, darker test (r 7-8, body 2) with 11 long spines, z .405 in front of the crust: they read as dark spiky balls on the boulder tops, still small (the floor's light is dim by design)
- r14.2 [figures] the school reads (edge 97 %, sep .29); fish countershaded (r13.4)
- r14.3 [light] the floor stays the dimmest band (light range 4.25 stops surface to floor), as the brief asks
SPENT light (min 62/90): one sunAt drives the darkness map, the shaft bands and the plankton; the caustic net comes from the surface's own waves; 4.25 stops from the surface to the floor, dark share 13 %, amber only where kelp is lit through; landing pools in the palette. An additive caustic over the bg1 cobbles was weighed and left: at the alpha it would need, the snap puts it back (light.md §15)
  evidence: gap closed in r14: region far-kelp: reads as planned (L 63.8); it was lamp-ramps — an area of 21 px at 183,433 (12x9), inside lamp 2's radius, changes hue at the palette snap: it snaps to #d6f4dc; a glow over a formed plane behind was not read for rings (7267 px with a normal inside a lamp's radius: a band there can be the form's own): the palette holds each material in a lamp's radius mixed to its full strength, and key plus lamp where both land; lamp bodies emissive 90–130; lights.dither .02 at most (ref.mjs light 14) in r06

## round 15 · min 64/90 · vs the spec · shots/rounds/r15/sheet.png
- r15.1 [light] correction to the light SPENT note: the additive net over bg1's cobbles was then tried, and it does show (BEAM add .13 on the net's brightest lines, a little finer than the play floor's, z .665): the caustic dapple now runs across the whole floor between and behind the boulders; at 2.2x finer it boiled like noise, so it stays near the play floor's scale
- r15.2 [light] check: SEAM OK, CADENCE OK, no PULSE, mean change 3.1 %/frame, light range 4.27 stops, palette 196
- r15.3 [plain] the far floor is busier now (net over cobbles); the boulders still hold the darkest floor values, so the floor stays the dimmest band

HANDOVER (min 75/90, 84 %)
