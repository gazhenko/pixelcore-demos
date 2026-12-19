
## round 01 · min 15/90 · vs the spec · shots/rounds/r01/sheet.png
- r01.1 far planes are flat washed bands with boxy field cells -> rebuild each as 2-3 overlapping rolling lobes with slope normals, lit left flanks, scalloped copses, contour hedges
- r01.2 meadow at 4x is horizontal smear + specks, not grass; ground shadows faint -> vertical tuft strokes lit by normals, stronger key vs fill
- r01.3 sky top band flat 8.9 % -> even band spacing (curve 1) + high thin streaks a step off the sky

## round 02 · min 23/90 · vs the spec · shots/rounds/r02/sheet.png
- r02.1 far planes still read as flat muddy bands: key too weak vs far fill -> lower ambient.far, steeper lobe slopes, less flat tops (downs ruled edge)
- r02.2 meadow texture is horizontal smear at 4x -> denser vertical tuft strokes, ground patch noise stretched vertically
- r02.3 sky upper band flat 6 % -> more sky tones (12) so bands are narrower; wisps there

COMPLETE (min 28/90): a complete working version exists. From here every round spends the time on the biggest difference or the next lever (process.md §9.1).

## round 03 · min 28/90 · vs the spec · shots/rounds/r03/sheet.png
- r03.1 far planes: lone-face lobes, flat light -> swell normals in each lobe body
- r03.2 upper sky one flat band -> high cirrus streets a step off the sky
- r03.3 washing in the mill's shadow, pole smeared by warp heal -> line moved nearer, cloth translucent, warps skip tiles holding things

## round 04 · min 32/90 · vs the spec · shots/rounds/r04/sheet.png
- r04.1 fronts took 35 % of the key so shade read brown -> sun.face .2: fronts sit in the cool fill, flanks glow
- r04.2 birds unmeasured (box = whole orbit) -> boxes() at each bird's place now
- r04.3 far planes still weak two-values -> lower far fill

## round 05 · min 34/90 · vs the spec · shots/rounds/r05/sheet.png
- r05.1 [light] far planes (hills/downs/ridge, centre band): one light value — 70 % of px shared one normal (-1/3,-1/3); lever: per-lobe swell normals with real x-gain (coombs lit on the sun flank, lee in the fill)
- r05.2 [light] tree crown (left, play): flat mid green in final though the light view models clumps — transl .5 under a key from behind lit the whole crown evenly; lever: transl .12
- r05.3 sky upper band y 27-49 one flat colour; washing at the same value as the meadow; birds 5 px; lever: 18-tone sky ramp, emis on the backlit linen, 7 px wing span

## round 06 · min 42/90 · vs the spec · shots/rounds/r06/sheet.png
- r06.1 [figures] birds (upper sky): 5 px V of 1 px lines, under the size floor so no third of the box stands off; lever: 7 px span, 2 px deep wings in two tones, box 9x8
- r06.2 washing (right, by the cottage): pale cloth at the meadow's value, half in the mill's cast shadow; lever: lighter warm LINEN ramp (sun-shot linen)
- r06.3 sky upper band (y 27-49): one lilac tone over 3 % of the frame; lever: a second, higher field of darker mackerel streaks and the ramp back to 11 tones (6-10 per scenes 8.9)
TICK sky-built (min 44/90): own layer at z 1: an 11-tone banded gradient with warped seams and a glow at the low sun, two cloud fields at two heights (cirrus lit from below-left, darker mackerel above), drifting wisps as connected tapering lenses
TICK ground-face n/a (min 44/90): no ground in section: the meadow is seen from above down to the frame's foot, where a foreground grass mass frames it; no cut face anywhere

## round 07 · min 44/90 · vs the spec · shots/rounds/r07/sheet.png
- r07.1 [figures] washing (right, by the cottage): read in the shade value of the meadow because emis 0.22 is nothing on a 0..255 scale; lever: emis 34 (emisGI 0) — the sun-shot linen now glows off the mill's shadow band
- r07.2 sky top band (y 5-27): one blue tone 4.7 % of the frame after the ramp went to 11; lever: 13 tones and the mackerel field from y 2
- r07.3 tree region markSize 6.7 vs plan 16.9: crownMass marks are 2 px leaf marks plus clumps; the crown now models (transl .12), the plan's cell is the coarser read — accepted
TICK cadence (min 46/90): record --check: SEAM OK (t 8 byte-identical to t 0); CADENCE OK: sails 40 held steps per loop, 6 frames each at 30 fps (5 at 25), the seam is one more step; birds 1 lap and 10-14 flaps per loop; washing is wave cloth at 3-5 waves per loop; wind gusts and wisps cycle with loop T

## round 08 · min 46/90 · vs the spec · shots/rounds/r08/sheet.png
- r08.1 [plain] sky upper band (y 26-52): the mackerel streaks were flushed in the band's own tone and merged with it into one 5.7 % region; lever: flush them from the CLOUD ramp (grey-lilac body, rose underside lit from below)
- r08.2 tree region markSize 6.7 vs the plan's 16.9 (advice): the crown reads as clumps with 2 px leaf marks; kept
- r08.3 far planes: swells read now (2.9 stops); the copse rows on the hills are a little regular; lever if time: vary copse spacing

## round 09 · min 46/90 · vs the spec · shots/rounds/r09/sheet.png
- r09.1 [plain] sky upper band: the mackerel field at cover .38 joined into one sheet of CLOUD[0] (5.7 %); lever: four tones (shade, body, rose lit underside, gold rim) and cover .3 so streaks stay separate
- r09.2 birds: form spans 0.07 inside (hint) — they are 2-tone silhouettes against the sky at 9 px; accepted at this size
- r09.3 washing reads now (edge 67 %); tree region markSize advice kept

## round 10 · min 47/90 · vs the spec · shots/rounds/r10/sheet.png
- r10.1 [focal] windmill breast (centre): the face away from the key was one near-black box, its weatherboards lost; lever: ambient.form .45 (the sky fill lights boards tilted up, leaves lap undersides dark) and the lap rows a step darker in albedo
- r10.2 sky top band (y 4-22): 3.9 % one blue tone (advice); lever if time: a tighter gradient curve at the top
- r10.3 copse rows on the hills (centre-left, right): regular strings of equal crowns; lever if time: vary gaps and sizes

## round 11 · min 50/90 · vs the spec · shots/rounds/r11/sheet.png
- r11.1 gusts on the meadow (centre, play): the tufts bend 1-2 px, so a gust was hard to follow across the field; lever: a warm sheen in two flat levels on the meadow's own depth band where the same wind field pushes hardest (grass laid over shows pale undersides), rolling left to right
- r11.2 tree lines on the hills: strings of equal crowns read as stamped hedges; lever: short gaps and now and then a taller tree
- r11.3 [plain] sky top band (y 4-22): 3.9 % one blue tone (advice); lever: gradient curve .8 packs the top bands tighter

## round 12 · min 51/90 · vs the spec · shots/rounds/r12/sheet.png
- r12.1 [plain] sky top band (y 2-21): still 3.3 % in one blue after the curve change — a different lever: a deeper zenith stop (0x44527c) at the head of the sky ramp, so the top splits into two bands and the value structure gets its darkest sky
- r12.2 tree region markSize (advice): crown marks are finer than the plan's cell; the crown reads as clumps lit on the left — kept
- r12.3 focal (windmill): sails, lit side and lapped breast read at 1x; nothing further planned

## round 13 · min 51/90 · vs the spec · shots/rounds/r13/sheet.png
- r13.1 chimney (cottage, right): nothing showed the wind's direction above the meadow on the right; lever: createPuffs smoke from the chimney, leaning right with the same wind (seam re-checked: byte-identical)
- r13.2 advice: done — the sky's top bands stay wide on purpose (the brief asks for a sky in wide bands); the zenith stop split the top
- r13.3 DECISIONS.md brought to the build: light numbers, castOnGround, cloud shadows and gust sheen as fx veils, motion list, palette

## round 14 · min 53/90 · vs the spec · shots/rounds/r14/sheet.png
- r14.1 [figures] birds (upper sky): the two wing tones were 0.07 apart in luma; lever: the trailing edge a warm mid (#8a6a62), the sun through the feathers, against a near-black leading edge
- r14.2 [figures] washing (right): 0.47 on a 0.45 meadow; lever: emis 56 so the backlit cloth glows clear of the grass and the mill's shadow band
- r14.3 advice: done — sky top band kept wide by design

## round 15 · min 53/90 · vs the spec · shots/rounds/r15/sheet.png
- r15.1 [timing] washing (right): all four items swung in one phase, a stiff row; lever: the swing phase runs down the line, the downwind items a beat later (follow-through); seam re-checked byte-identical
- r15.2 sails: held 9° steps, 6 frames each at 30 fps — mechanical by brief (held whole-frame steps); kept
- r15.3 gusts: the crown, meadow tiles, sheen and fore grass all read one field, so a gust reaches the tree first and the cottage last; kept

## round 16 · min 54/90 · vs the spec · shots/rounds/r16/sheet.png
- r16.1 [figures] washing (right): its middle and lower thirds were judged against ochre grass at a near hue (0.08); lever: cool-white linen, off the grass by hue as well as value, and the box drawn line-to-hem round the cloths only
- r16.2 birds and sails read; the tree region's mark-size advice stays (crown marks finer than the plan's cell)
- r16.3 sky top band advice stays by design

## round 17 · min 57/90 · vs the spec · shots/rounds/r17/sheet.png
- r17.1 washing: done — reads on the lit frame (sep 0.34) and in the clip (x5 ok) after the cool-white linen and the tight box
- r17.2 [motion] smoke (cottage chimney): the plume was near-white and pulled the eye off the mill; lever: greyer smoke tones (LINEN 2/1/0)
- r17.3 [motion] every soft part already rides the one wind (crown, meadow, fore grass, sheen, washing, smoke); far planes carry drifting cloud shadow; the sails are the only hinged part, held steps by brief

## round 18 · min 60/90 · vs the spec · shots/rounds/r18/sheet.png
- r18.1 fore grass base (bottom edge): straight vertical cuts where the mass switched between green and straw ramps by x (blocks in the albedo, not warp seams); lever: a hashed, ragged switch; the fore warps also pinned above the base (y 226) so its rows never shear
- r18.2 sheen: done — the gust sheen rolls with the field and reads in the clip; nothing open on it
- r18.3 [motion] done: one wind drives crown, meadow, fore grass, sheen, washing and smoke; far planes carry cloud shadow; a mover on every plane
SPENT motion (min 61/90): every soft part rides the one wind field; each plane has a mover in its own px; the only hinged part (sails) turns in held steps by brief
  evidence: gap closed in r18: every large mass moves (19 % of px ever change); it was hills (12 % of the frame) does not move: 0.9 % of its px ever change; sky (33 % of the frame) barely moves: 5.7 % of its px ever change, 3.3 % in the upper-left in r01

## round 19 · min 63/90 · vs the spec · shots/rounds/r19/sheet.png
- r19.1 tree crown (left): busy with 2 px leaf marks (mark size 6.7 against the plan's 16.9) and the row warp sheared it in streaks; lever: marks .1 so the clumps carry the crown, crown warp amp 2.4 -> 1.8 px — region now ok (7.7, gap .90)
- r19.2 grass: done — fore and meadow grass ride the wind; the fore base no longer shows straight cuts
- r19.3 framing: the fore grass band (11 % of the frame) is the dark frame along the bottom, three tones, ragged top; kept
SPENT framing (min 64/90): no framing ink in this frame: an open landscape; the bottom fore band is lit grass in three tones with a ragged top, not ink
  evidence: gap closed in r19: dead dark 8×8 blocks 0 %

HANDOVER (min 74/90, 82 %)
