// @ts-check
// Harbour in the Rain — an 8 s seamless loop, 480×270. The plan (plan.json, from tools/gen-brief.mjs) lays the
// planes, masses, forms and materials; this page adds what a plan cannot say: the water (each plane mirrors itself
// below its own waterline), the boats lifted out as painted art that rides the swell, the mooring ropes, the rain,
// the splashes, the lighthouse beam and every light. Everything that moves is a pure function of t mod T.
import plan from './plan.json' with { type: 'json' };
import {
  createApp, setFrame, withUrlEnv, STEP, bakeScene, blockoutScene, buildPalette, registerPalette, hexToLinear,
  shapeOf, formOf, materialOf, paintSurface, bakeReflection, createLife, createWind, createField, createWarp,
  createPainted, liftArt, PixelBuf, veilTones, airRamps, litRamp, createStepper, bakeOcclusion, areasFromEmitters, formPlane, formRidged, shapeRect, skyGradient, cloudField, Plate, cycle, wave, hash2,
} from './engine/pixelcore.js';

const T = 8;                                     // THE LOOP, seconds
const [W, H] = /** @type {[number, number]} */ (plan.size), S = setFrame(W, H);
const SIDE = Math.min(W, H);
const RAMPS = /** @type {Record<string, number[]>} */ (plan.palette.ramps);
const SHAPES = /** @type {any[]} */ (plan.shapes);
const byId = new Map(SHAPES.map((s) => [s.id, s]));
const PAINT = { shapeOf, formOf, materialOf, paintSurface };
const down = createStepper(Object.values(RAMPS));
const luma = (/** @type {number} */ c) => ((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11;

// ---- the boats are painted art that moves: kept out of the baked play layer, painted into their own sprites
const BOATS = [
  { id: 'A', parts: ['boatA', 'boatA_rail', 'boatA_boot', 'boatA_house', 'boatA_win', 'boatA_mast'], bob: { n: 2, amp: 1, ph: 0.0 }, surge: { n: 1, amp: 2, ph: 0.1 }, tilt: { n: 1, ph: 0.35 } },
  { id: 'B', parts: ['boatB', 'boatB_rail'], bob: { n: 3, amp: 1, ph: 0.4 }, surge: { n: 1, amp: 2, ph: 0.6 }, tilt: { n: 2, ph: 0.1 } },
  { id: 'C', parts: ['boatC', 'boatC_rail', 'boatC_house', 'boatC_mast'], bob: { n: 2, amp: 1, ph: 0.7 }, surge: { n: 1, amp: 0, ph: 0 }, tilt: { n: 1, ph: 0.8 } },
];
const BOAT_IDS = new Set(BOATS.flatMap((b) => b.parts));
const B = blockoutScene(plan, { view: [W, H], paint: PAINT, spare: 100 });                 // the palette and the light
const BS = blockoutScene({ ...plan, shapes: SHAPES.filter((s) => !BOAT_IDS.has(s.id)) }, { view: [W, H], paint: PAINT });  // the bake
const LAYER = B.layerOf;                         // plane → layer name
const PLAY = LAYER.play, MID = LAYER.mid, FAR = LAYER.far, SKY = LAYER.sky;
const planeOf = (/** @type {string} */ name) => /** @type {any} */ (B.stack.planes.find((p) => p.name === name));
const zOf = (/** @type {string} */ layer) => /** @type {any} */ (B.stack.layers.find((l) => l.name === layer)).z;

// waterlines (px): the far shore's, the quay's; and the quay's own right end
const fy = (/** @type {number} */ f) => Math.round(f * H), fx = (/** @type {number} */ f) => Math.round(f * W);
const WL_FAR = fy(0.548), WL_QUAY = fy(0.604), QUAY_X1 = fx(0.684);

/** px box of a plan shape @param {string} id */
function boxOf(id) {
  const d = byId.get(id).shape, b = d.box ?? (() => {
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
    for (const [x, y] of d.outline) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return [x0, y0, x1 - x0, y1 - y0];
  })();
  return [Math.floor(b[0] * W), Math.floor(b[1] * H), Math.ceil((b[0] + b[2]) * W) - Math.floor(b[0] * W), Math.ceil((b[1] + b[3]) * H) - Math.floor(b[1] * H)];
}

const toKey = (() => { const a = (plan.light.key.azimuth * Math.PI) / 180; return [Math.cos(a), -Math.sin(a)]; })();
/** paint plan shapes into a buffer the way the blockout does @param {PixelBuf} pb @param {string[]} ids @param {number} z */
function paintShapes(pb, ids, z) {
  const list = ids.map((id) => byId.get(id)).sort((a, b) => { const A = boxOf(a.id), C = boxOf(b.id); return C[2] * C[3] - A[2] * A[3]; });
  const box = [0, 0, pb.w, pb.h];
  list.forEach((s, i) => {
    const po = { short: SIDE, seed: 900 + i * 17 };
    const shape = shapeOf(s.shape, box, po), form = formOf(s.form || { kind: 'flat' }, box, { ...po, shape, light: toKey });
    const mat = materialOf(s.material, RAMPS, { ...po, detail: 1 });
    pb.brush({ z, occ: 0, emis: 0, nx: 0, ny: 0 });
    paintSurface(pb, shape, form, mat, { z, ztest: false });
  });
}

const CLOUD = [0x111226, 0x1a1b34, 0x262744, 0x343454];
// ---- extra bake stages: window mullions, contact shade, the water (each plane mirrors itself), the quay's mirror
const LIT_WINDOWS = SHAPES.filter((s) => s.group === 'window' && s.role === 'light').map((s) => boxOf(s.id));
const DARK_WINDOWS = SHAPES.filter((s) => s.group === 'window' && s.role !== 'light').map((s) => boxOf(s.id));
const STAGES = [
  { name: 'windows', paint(/** @type {any} */ ctx) {
    const M = ctx.layers[MID], z = zOf(MID), frame = RAMPS.wood[1], sill = RAMPS.stone[3];
    M.brush({ z, occ: 0, emis: 0, nx: 0, ny: 0, ztest: false });
    for (const [x, y, w, h] of LIT_WINDOWS) {   // a lit window: four panes in a dark frame
      M.rect(x + (w >> 1), y, 1, h, frame);
      M.rect(x, y + Math.round(h * 0.42), w, 1, frame);
    }
    for (const [x, y, w, h] of [...LIT_WINDOWS, ...DARK_WINDOWS]) M.rect(x - 1, y + h, w + 2, 1, sill);   // sills
    DARK_WINDOWS.forEach(([x, y, w, h], i) => {                 // the sleeping rooms: curtains, a few shutters
      const k = hash2(i, x, 77);
      if (k < 0.3) M.rect(x + (k < 0.15 ? 0 : w - 2), y, 2, h, RAMPS.plRose[1]);
      else if (k < 0.5) { M.rect(x, y, w, Math.round(h * 0.45), RAMPS.plGrey[1]); }
      else if (k < 0.66) { M.rect(x - 2, y, 2, h, RAMPS.teal[1]); M.rect(x + w, y, 2, h, RAMPS.teal[1]); }
      else if (k < 0.74) M.rect(x, y, w, h, RAMPS.wood[1]);    // boarded
    });
    M.brush({ ztest: true });
  } },
  { name: 'contact', paint(/** @type {any} */ ctx) {
    bakeOcclusion(ctx.layers[PLAY], { reach: S.px(4) });
    bakeOcclusion(ctx.layers[MID], { reach: S.px(4) });
  } },
  { name: 'sky', paint(/** @type {any} */ ctx) {
    const K = ctx.layers[SKY];
    K.brush({ z: 1, occ: 0, emis: 0, nx: 0, ny: 0, ztest: false });
    skyGradient(K, 0, 0, W, WL_FAR, RAMPS.sky, { seam: 4, warp: 6, glow: { x: fx(0.3), y: WL_FAR, r: S.px(300), ry: S.px(110), steps: 1.5 }, seed: 5 });
    const P = new Plate(W, H);                                  // a low, wet ceiling: two decks of rain cloud
    cloudField(P, { top: 0, bottom: fy(0.2), cover: 0.62, cell: [S.px(150), S.px(26)], tones: { shade: 1, body: 2, lit: 3, rim: 4 }, light: [0.4, 1], seed: 11 });
    cloudField(P, { top: fy(0.16), bottom: fy(0.36), cover: 0.42, cell: [S.px(120), S.px(18)], tones: { shade: 1, body: 2, lit: 3, rim: 4 }, light: [0.4, 1], seed: 17 });
    P.flush(K, CLOUD);
    K.brush({ ztest: true });
  } },
  { name: 'water', paint(/** @type {any} */ ctx) {
    const sky = ctx.layers[SKY], far = ctx.layers[FAR], mid = ctx.layers[MID], play = ctx.layers[PLAY];
    // the sky is the water's base colour everywhere below the far shore, a step down
    sky.brush({ z: 1, occ: 0, emis: 0, nx: 0, ny: 0 });
    bakeReflection(sky, sky, { axis: 'y', line: WL_FAR, y: WL_FAR, h: H - WL_FAR, mode: 'put', gap: 0, jitter: 0, tone: (c) => down(c, -1), seed: 3 });
    // swell lines on the open water: the sky's glow caught on wave backs, shorter and closer toward the far shore
    for (let i = 0; i < 300; i++) {
      const v = hash2(i, 1, 91), y = WL_FAR + 2 + Math.floor(v * v * (H - WL_FAR - 4)), d = (y - WL_FAR) / (H - WL_FAR);
      const x = Math.floor(hash2(i, 2, 91) * W), len = 3 + Math.floor((4 + 26 * d) * hash2(i, 3, 91));
      const base = sky.colorAt(x, y), c = hash2(i, 4, 91) < 0.7 ? down(base, 1) : down(base, -1);
      for (let j = 0; j < len; j++) if (sky.colorAt(x + j, y) === base) sky.put(x + j, y, c);
    }
    // the far shore, the breakwater and the lighthouse below their own waterline, darker and broken
    far.brush({ z: zOf(FAR), occ: 0, emis: 0, nx: 0, ny: 0 });
    bakeReflection(far, far, { axis: 'y', line: WL_FAR, y: WL_FAR, h: H - WL_FAR, mode: 'put', gap: 0.12, jitter: 2, row: 1, tone: (c) => down(c, -1), emis: 0.6, seed: 5 });
    // the houses about the quay's waterline (their lower floors show; the quay's mirror lies over the first rows)
    // under the quay the water is a surface of its own on this plane: long low ripples the moon catches, then the
    // houses mirrored INTO it (tint keeps the ripples' normals); what mirrors darker than the ripple (the unlit
    // windows, the shade sides) gives way to the ripple, so only the lit fronts and the lit windows come through
    mid.brush({ z: zOf(MID), occ: 0, emis: 0, nx: 0, ny: 0 });
    const ripples = formRidged(formPlane({ origin: [0, WL_QUAY], pitch: 70 }), { along: 'v', period: S.px(5), profile: 'round', tilt: 0.7, jitter: 0.4, seed: 4 });
    paintSurface(mid, shapeRect(0, WL_QUAY, QUAY_X1, H - WL_QUAY), ripples, { ramp: RAMPS.sky, body: 1, light: { gloss: 0.4 } }, { z: zOf(MID), ztest: false });
    bakeReflection(mid, mid, { axis: 'y', line: WL_QUAY, x: 0, w: QUAY_X1, y: WL_QUAY, h: H - WL_QUAY, mode: 'tint', gap: 0.12, jitter: 3, row: 2, smear: 4, tone: (c, under) => { const d = down(c, -2); return luma(d) < luma(under) + 6 ? under : d; }, emis: 0.6, seed: 7 });
    // wet stone: puddles lie in the cobbles' low spots, lenses one or two rows deep. They mirror the night (a cool
    // sheen) and catch the lamp inside its pool (the lantern's own image there is the streak drawn per frame)
    const cobble = new Set(RAMPS.cobble), [, qy, qw, qh] = boxOf('quay_top');
    for (let i = 0; i < 22; i++) {
      const k = hash2(i, 9, 41), w = 3 + Math.floor(k * k * 13), x0 = Math.floor(hash2(i, 7, 41) * (qw - w - 4)) + 2;
      const y0 = qy + 2 + Math.floor(hash2(i, 8, 41) * (qh - 4)), near = Math.abs(x0 + w / 2 - LANTERN_AT.x) < 46;
      for (let r = 0; r < (w >= 7 ? 2 : 1); r++) for (let x = x0 + r * 2; x < x0 + w - r * 2; x++) {
        const y = y0 + r;
        if (!cobble.has(play.colorAt(x, y))) continue;
        play.tint(x, y, near ? RAMPS.cobble[4] : RAMPS.sky[r ? 1 : 2]);
      }
    }
    // the quay, the lamppost and the lantern: still, so baked into the play layer
    play.brush({ z: zOf(PLAY) + 0.03, occ: 0, emis: 0, nx: 0, ny: 0, mat: 0 });
    bakeReflection(play, play, { axis: 'y', line: WL_QUAY, x: 0, w: QUAY_X1, y: WL_QUAY, h: H - WL_QUAY, mode: 'put', gap: 0.08, jitter: 2, row: 1, smear: 3, tone: (c) => down(c, -3), emis: 0.7, seed: 9 });
  } },
  { name: 'rims', paint(/** @type {any} */ ctx) {
    // the near jetty is wet: the planks' top edge mirrors the sky in broken runs, and each pile keeps a thin sheen
    // down the side that faces the harbour, in runs of a few rows (a reflection, so a little emissive: the near
    // plane's light is too low to lift it; never an outline)
    const L = ctx.layers[LAYER.fore];
    if (!L) return;
    const top = fy(0.95);
    for (let x = 0; x < W; x++) {
      let y = top;
      while (y < H && !L.has(x, y)) y++;
      if (y < H && hash2(Math.floor(x / 3), 1, 77) < 0.7) { L.tint(x, y, RAMPS.sky[hash2(Math.floor(x / 7), 2, 77) < 0.5 ? 5 : 6]); L.setEmis(x, y, 40); }
    }
    const edges = /** @type {[number, number, number][]} */ ([[fx(0.054), 0, -1], [fx(0.086), fx(0.052), -1], [fx(0.93), W - 1, 1]]);
    for (const [from, to, dir] of edges) for (let y = fy(0.38); y < top; y++) {
      if (hash2(Math.floor(y / 4), from, 78) > 0.6) continue;
      for (let x = from; dir < 0 ? x >= to : x <= to; x += dir) if (L.has(x, y)) { L.tint(x, y, RAMPS.sky[5]); L.setEmis(x, y, 30); break; }
    }
  } },
];

// ---- the palette: the plan's colours and lit tones, the air the beam makes, rain and splash tints
const RAIN = [0x6e7498, 0x8a90b4, 0xa6aac8];
const MIST = RAMPS.sky[5];
const BEAM = 0xc8d4f4, LANTERN = 0xffb060, LH = 0xd8e4ff;
const behindBeam = [...RAMPS.sky, ...RAMPS.head.slice(1)];
const ENV = withUrlEnv(B.stack.apply({ ...B.env, palette: 'harbour', loop: T, bloom: { halo: 0 }, lights: { dither: 0.02 }, fgLight: 0.45 }));
// the gull: pale under the moon; its tones under the key and the fill
const GULL = [0x2a2e3c, 0x5a6074, 0x9aa0b2, 0xd0d4de], GULL_INK = 0x14151b, BEAK = 0xd8a838, LEG = 0xc07868;
const keyMax = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * 1.2);
const PALETTE = buildPalette({ colors: [...new Set([...B.colors, ...RAIN, ...CLOUD, ...GULL, GULL_INK, BEAK, LEG,
  ...litRamp([GULL[2], GULL[3]], keyMax, { steps: 6, from: 0, to: 1, fill: ENV.ambient.near, litClamp: ENV.litClamp ?? 0.7 }),
  ...litRamp([BEAK, LEG], keyMax, { steps: 3, from: 0.2, to: 1, fill: ENV.ambient.near, litClamp: ENV.litClamp ?? 0.7 }),
  ...veilTones([...RAMPS.sky.slice(0, 6), ...CLOUD], BEAM, [0.07, 0.15, 0.25], 'add'),
  ...veilTones(RAMPS.sky.slice(0, 5), LANTERN, [0.2, 0.4], 'add'),
  ...veilTones(RAMPS.sky.slice(0, 5), RAIN[1], [0.3, 0.5]),
  ...veilTones([...RAMPS.sky.slice(1, 6), ...RAMPS.head.slice(1, 4)], MIST, [0.15, 0.3, 0.45]),
  ...airRamps(RAMPS.sky, ENV).flat()])].slice(0, 256) });
registerPalette('harbour', PALETTE);

// ---- lights
const linMul = (/** @type {number} */ hex, /** @type {number} */ k) => hexToLinear(hex).map((c) => c * k);
const LANTERN_AT = { x: fx(0.468), y: fy(0.282) }, LH_AT = { x: fx(0.865), y: fy(0.241) };
const WINDOW_LIGHTS = LIT_WINDOWS.map(([x, y, w, h]) => ({ x: x + (w >> 1), y: y + (h >> 1) }));

// ---- rain: two sheets of slanted streaks, closed form, a whole number of wraps per loop on both axes
const SPAN_X = W + 40, SPAN_Y = H + 24;
const SHEETS = [
  { n: 120, falls: 7, len: 6, alpha: 0.42, z: 0, seed: 11 },        // near: over everything
  { n: 150, falls: 5, len: 4, alpha: 0.26, z: 0.62, seed: 23 },     // far: behind the quay and the boats
].map((s) => {
  const vy = (s.falls * SPAN_Y) / T, vx = SPAN_X / T, v = Math.hypot(vx, vy);
  return { ...s, vx, vy, dx: (s.len * vx) / v, dy: (s.len * vy) / v };
});

// ---- splashes: slots that each land once per cycle at a place re-rolled per cycle (the same every loop)
const SPLASH = Array.from({ length: 26 }, (_, i) => ({ k: [8, 8, 16, 16][i % 4], ph: hash2(i, 3, 41), seed: i }));
const WATER_Y0 = WL_QUAY + 4, WATER_Y1 = fy(0.95), QUAY_TOP = [fy(0.485), fy(0.515)];

/** @type {any} */ let M = null;
/** @param {any} app */
const scene = (app) => {
  let tick = 0;
  const place = () => {
    const t = (tick * STEP) % T;
    for (const b of M.boats) {
      const bob = Math.round(b.bob.amp * wave(t, T, b.bob.n, b.bob.ph)), sx = Math.round(b.surge.amp * wave(t, T, b.surge.n, b.surge.ph));
      b.kit.moveTo(b.x + sx, b.y + bob);
      b.kit.tiltTo(Math.round(wave(t, T, b.tilt.n, b.tilt.ph)));
      b.off[0] = sx; b.off[1] = bob;
    }
  };
  const step = (/** @type {number} */ dt) => { if (dt > 0) tick++; place(); M.life.update(dt, scene.camera); };
  const scene = {
    camera: { x: 0, y: 0 },
    enter() {
      const layers = BS.stack.layers.map((l) => (l.name === 'fore' ? { ...l, z: 0.22 } : l));   // lit form, not flat ink
      const baked = bakeScene({ layers, stages: [...BS.stages, ...STAGES], view: [W, H], size: BS.size, seed: BS.seed });
      // spills on the planes behind the play plane: each lit window on its facade, the lantern on the house fronts,
      // the lighthouse lantern on its tower and the breakwater
      const areas = areasFromEmitters(baked.buffers[MID], { max: 7, gain: 0.32, spread: 2.2, onMaterial: 0.9, falloff: 1 });
      areas.push({ x: LANTERN_AT.x, y: LANTERN_AT.y + 26, w: S.px(250), h: S.px(170), color: linMul(LANTERN, 1), gain: 0.42, shape: 'pool', falloff: 0.4, onMaterial: 0.9, level: 1 });
      app.renderer.setEnvironment({ ...ENV, areas, areaGlow: { ...(ENV.areaGlow || {}), levels: [1, 0.62, 0.3], wobble: 0.3 } });
      app.renderer.preloadPalette('harbour');
      const wind = createWind({ x: S.len(6), gust: S.len(8), seed: 3, loop: T });
      const life = createLife({ wind, events: app.events, view: [W, H], seed: 3, loop: T, layers: BS.stack });
      const g = /** @type {any} */ (globalThis); (g.__px ??= {}).life = () => life.stats;
      const play = baked.buffers[PLAY], zPlay = zOf(PLAY);
      const boats = BOATS.map((b, i) => {
        const pb = new PixelBuf(W, H);
        paintShapes(pb, b.parts, zPlay - 0.02 - i * 0.004);
        let x0 = W, y0 = H, x1 = 0, y1 = 0;
        for (const id of b.parts) { const [x, y, w, h] = boxOf(id); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
        // strakes: a dark seam every 3 px down the hull, following its sheer (the hull's own px only)
        const hull = boxOf(b.parts[0]), hullC = new Set(RAMPS[byId.get(b.parts[0]).material.ramp]);
        for (let x = hull[0]; x < hull[0] + hull[2]; x++) {
          let top = -1;
          for (let y = hull[1]; y < hull[1] + hull[3]; y++) {
            const c = pb.has(x, y) ? pb.colorAt(x, y) : -1;
            if (!hullC.has(c)) continue;
            if (top < 0) top = y;
            if ((y - top) % 3 === 2 && y - top > 1) pb.put(x, y, down(c, -1));
          }
        }
        const art = liftArt(pb, x0, y0, x1 - x0, y1 - y0);
        const kit = life.add(createPainted({ layer: play, name: PLAY, art, x: x0, y: y0, anchor: [0, 0], tilt: 1 }));
        return { ...b, kit, x: x0, y: y0, w: x1 - x0, h: y1 - y0, wl: y1, off: [0, 0] };
      });
      // the water moves: the mirrored bands slide in rows under a swell that runs toward us (3 waves per loop)
      const swell = life.add(createField('wave', { amp: 2, length: 32, speed: 12, dir: 90, axis: 'x', ragged: 0, hz: 5 }));
      const warps = [
        life.add(createWarp({ layer: baked.buffers[SKY], name: SKY, x: 0, y: WL_FAR + 1, w: W, h: H - WL_FAR - 1, field: swell, axis: 'rows', pin: 'top', amp: 2, bend: 0.6, hz: 5, heal: false, plane: planeOf('sky') })),
        life.add(createWarp({ layer: baked.buffers[FAR], name: FAR, x: 0, y: WL_FAR + 1, w: W, h: H - WL_FAR - 1, field: swell, axis: 'rows', pin: 'top', amp: 2, bend: 0.6, hz: 5, heal: false, plane: planeOf('far') })),
        life.add(createWarp({ layer: baked.buffers[MID], name: MID, x: 0, y: WL_QUAY + 1, w: QUAY_X1 + 4, h: H - WL_QUAY - 1, field: swell, axis: 'rows', pin: 'top', amp: 2, bend: 0.6, hz: 5, heal: false, plane: planeOf('mid') })),
        life.add(createWarp({ layer: play, name: PLAY, x: 0, y: WL_QUAY + 1, w: QUAY_X1 + 4, h: H - WL_QUAY - 1, field: swell, axis: 'rows', pin: 'top', amp: 2, bend: 0.6, hz: 5, heal: false })),
      ];
      app.setLayers(baked);
      M = { life, boats, baked, warps };
      step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { M.life.reset(); tick = Math.round(t / STEP); step(0); },
    /** @param {any} r */
    render(r) {
      const t = ((r.time % T) + T) % T;
      M.life.draw(r.batch, 0, r.camera);
      M.life.draw(r.batch, 1);
      M.life.drawFx(r.fx);
      M.life.lights(r);
      drawRopes(r, t);
      drawPennants(r, t);
      drawWater(r, t);
      drawAir(r, t);
      drawBeam(r, t);
      drawGull(r, t);
      drawSleepers(r, t);
      drawRain(r, t);
      // the lights: the lantern (a small smooth flicker), the windows (soft), the lighthouse (brighter as it faces us)
      // the cast light stays still (a flicker on the big lit stone would boil through the palette); the flame
      // flickers on the glass itself, in held steps 5 times a second
      r.addLight({ x: LANTERN_AT.x, y: LANTERN_AT.y, radius: S.fy(0.3), color: linMul(LANTERN, 1), intensity: 1.5, kind: 'point' });
      const fk = hash2(Math.floor(cycle(t, T, 1) * T * 5), 5, 31);
      r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0 }).rect(LANTERN_AT.x - 2, LANTERN_AT.y - 1, 4, 5, 0xffc070, 0.06 + 0.14 * fk);
      const face = Math.max(0, Math.sin((2 * Math.PI * t) / T));
      r.addLight({ x: LH_AT.x, y: LH_AT.y, radius: S.fy(0.1), color: linMul(LH, 1), intensity: 1.0 + 0.8 * face, kind: 'point' });
    },
    inspect: () => ({ warnings: [...B.warnings, ...(M ? M.life.warnings : [])], palette: PALETTE.length, loop: T, layers: BS.stack.layers.map((l) => `${l.name}@${l.z}`) }),
    boxes: () => [{ name: 'gull', x: GULL_AT.x - 10, y: GULL_AT.y - 15, w: 20, h: 15 }],
  };
  return scene;
};

// ---- mooring ropes: from a bollard or a ring to the boat; slack when the boat comes in, taut when it drifts off
const ROPES = [
  { boat: 0, from: [fx(0.118), fy(0.47)], to: [fx(0.066), fy(0.556)] },
  { boat: 0, from: [fx(0.29), fy(0.47)], to: [fx(0.238), fy(0.562)] },
  { boat: 1, from: [fx(0.29), fy(0.47)], to: [fx(0.305), fy(0.594)] },
  { boat: 1, from: [fx(0.468), fy(0.565)], to: [fx(0.432), fy(0.594)] },
].map((p) => ({ ...p, L: Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]) * 1.035 }));
const ROPE_C = RAMPS.wood[3];
/** @param {any} r @param {number} t */
function drawRopes(r, t) {
  r.batch.style({ z: zOf(PLAY) - 0.03, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
  for (const p of ROPES) {
    const b = M.boats[p.boat], x1 = p.to[0] + b.off[0], y1 = p.to[1] + b.off[1], x0 = p.from[0], y0 = p.from[1];
    const d = Math.hypot(x1 - x0, y1 - y0), sag = d >= p.L ? 0 : d * Math.sqrt(0.375 * (p.L / d - 1));
    let px = x0, py = y0;
    const n = 10;
    for (let i = 1; i <= n; i++) {
      const u = i / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + 4 * u * (1 - u) * sag);
      r.batch.line(px, py, x, y, 1, ROPE_C);
      px = x; py = y;
    }
  }
}

// ---- a pennant at each masthead streams down-wind (to the right, with the rain) and flaps in held 0.2 s steps
const PENNANTS = /** @type {[number, string, number, string][]} */ ([[0, 'boatA_mast', 0, 'white'], [2, 'boatC_mast', 2, 'red']]).map(([boat, id, ph, ramp]) => {
  const [x, y, w] = boxOf(id);
  return { boat, ph, ramp: RAMPS[ramp], x: x + w - 1, y };   // A's is pale: a red one vanished on the dark fronts
});
const FLAP = [[[0, 6], [0, 4], [0, 1]], [[0, 5], [1, 5]], [[0, 6], [0, 3], [2, 2]], [[0, 4], [1, 4], [3, 2]]];  // rows: [dx, len]
/** @param {any} r @param {number} t */
function drawPennants(r, t) {
  const b = r.batch, s = Math.floor(cycle(t, T, 1) * T * 5);
  b.style({ z: zOf(PLAY) - 0.025, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
  for (const p of PENNANTS) {
    const bt = M.boats[p.boat], f = FLAP[(s + p.ph + (hash2(s, p.boat, 61) < 0.35 ? 1 : 0)) % FLAP.length];
    const x = p.x + bt.off[0], y = p.y + bt.off[1];
    f.forEach(([dx, len], j) => b.rect(x + dx, y + j, len, 1, p.ramp[j ? 2 : 3]));
  }
}

/** the water's own life: the boats' broken mirror images, the lights' streaks, rain rings @param {any} r @param {number} t */
function drawWater(r, t) {
  const fxb = r.fx, step = Math.floor(cycle(t, T, 1) * T * 5);           // breaks re-roll 5 times a second
  fxb.style({ blend: 'alpha', lit: false, gain: 1, z: zOf(PLAY) + 0.035 });
  for (const b of M.boats) {
    const wl = b.wl - 1 + b.off[1];
    fxb.mirrorStyle({ row: 1, jitter: 1, gap: 0.45, stretch: 1, src: [zOf(PLAY) - 0.04, zOf(PLAY) - 0.01], seed: 4 + b.id.charCodeAt(0) })
      .mirror(b.x + b.off[0] - 2, wl, b.w + 4, Math.min(H - wl, b.h + 6), wl, 0x7c84b0, 0.8, step);
  }
  // streaks: the lantern, the lit windows, the lighthouse, each hanging from its waterline
  fxb.style({ blend: 'add', lit: false, gain: 1, z: zOf(PLAY) + 0.035 }).streakStyle({ gap: 0.5, jitter: 1, taper: 0.55, row: 1, dir: 'down' });
  fxb.streak(LANTERN_AT.x + 1, WL_QUAY + 2, (WL_QUAY - LANTERN_AT.y) * 1.25, 2, LANTERN, 0.5, 1, step);
  fxb.style({ z: 0 }).streak(LANTERN_AT.x + 1, fy(0.487), 12, 2, LANTERN, 0.22, 3, Math.floor(step / 2));
  for (const [i, l] of WINDOW_LIGHTS.entries()) if (l.x < QUAY_X1 && !(i === 3 && t >= 3.6 && t < 6.4)) fxb.streak(l.x, WL_QUAY + (WL_QUAY - l.y) - 2, 26, 1, 0xffa850, 0.3, 10 + i, step);
  const face = Math.max(0, Math.sin((2 * Math.PI * t) / T));
  fxb.style({ z: zOf(FAR) - 0.01 }).streak(LH_AT.x, WL_FAR + 1, (WL_FAR - LH_AT.y) * 1.3, 1, LH, 0.35 + 0.3 * face, 2, step);
  // rain rings on the water, little crowns on the quay top
  fxb.style({ blend: 'alpha', lit: false, gain: 1, z: 0 });
  for (const s of SPLASH) {
    const u = cycle(t, T, s.k, s.ph), c = Math.floor(((t / T) * s.k + s.ph) % s.k);
    const life = u * (T / s.k);                                  // seconds since it landed
    if (life > 0.32) continue;
    const onQuay = s.seed % 5 === 0;
    const x = Math.floor(hash2(s.seed, c, 71) * W), y = onQuay ? QUAY_TOP[0] + Math.floor(hash2(s.seed, c, 72) * (QUAY_TOP[1] - QUAY_TOP[0])) : WATER_Y0 + Math.floor(hash2(s.seed, c, 73) * (WATER_Y1 - WATER_Y0));
    if (onQuay && x > QUAY_X1 - 4) continue;
    const a = 0.55 * (1 - life / 0.32), col = RAIN[2];
    if (onQuay) {
      if (life < 0.1) { fxb.rect(x - 1, y - 1, 1, 1, col, a); fxb.rect(x + 1, y - 1, 1, 1, col, a); fxb.rect(x, y, 1, 1, col, a * 0.7); }
      continue;
    }
    if (life < 0.08) fxb.rect(x, y, 2, 1, col, a);
    else if (life < 0.18) { fxb.rect(x - 1, y - 1, 4, 1, col, a * 0.8); fxb.rect(x - 2, y, 1, 1, col, a); fxb.rect(x + 3, y, 1, 1, col, a); }
    else { fxb.rect(x - 2, y - 1, 6, 1, col, a * 0.6); fxb.rect(x - 3, y, 1, 1, col, a * 0.6); fxb.rect(x + 4, y, 1, 1, col, a * 0.6); }
  }
}

/** rain haze lying on the far water: a low bank along the breakwater, drifting one wrap of its noise per loop */
const MISTV = { levels: 3, cell: [56, 7], grain: 0.75, edge: 0.85, dither: 0.2, wrap: 9, seed: 1, parallax: 1 };
/** @param {any} r @param {number} t */
function drawAir(r, t) {
  const u = t / T;
  r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: zOf(FAR) - 0.02, air: true });
  r.fx.veilStyle(MISTV).veilRect(-20, WL_FAR - 22, W + 40, 30, MIST, 0.5, -u * 9 * 56, 0);
}

/** the lighthouse beams: a two-sided lens, one turn per loop. Side-on a beam lies long across the haze; turned to
 *  us it shortens into a wide fan and the lantern flashes; turned away the tower hides its root. @param {any} r @param {number} t */
function drawBeam(r, t) {
  const th = (2 * Math.PI * t) / T, side = Math.cos(th), face = Math.sin(th);
  const cx = LH_AT.x, cy = LH_AT.y, lmax = W * 0.7, fxb = r.fx;
  fxb.style({ blend: 'add', lit: false, gain: 1, z: zOf(FAR) - 0.012, air: true });
  for (const sgn of [1, -1]) {                                   // the two beams, half a turn apart
    const f = face * sgn, dir = (side >= 0 ? -1 : 1) * sgn, len = Math.abs(side) * lmax;
    const k0 = f >= 0 ? 1 : 0.55;                                 // the beam toward us is the brighter
    for (const [k, a] of /** @type {[number, number][]} */ ([[1, 0.075], [0.62, 0.085], [0.32, 0.1]])) {
      const L = len * k, w1 = 6 + (26 + 34 * Math.max(0, f)) * k;
      if (L < 4) continue;
      fxb.band(cx + dir * 2, cy, cx + dir * L, cy + L * 0.03, 3, w1, BEAM, a * k0);
    }
    if (f > 0.55) {                                               // turned to us: a short wide glare to both sides
      const g = (f - 0.55) / 0.45, L = 8 + 22 * g;
      for (const d of [-1, 1]) for (const [k, a] of /** @type {[number, number][]} */ ([[1, 0.06], [0.6, 0.07], [0.3, 0.09]]))
        fxb.band(cx + d * 2, cy, cx + d * L * k, cy, 3, 4 + 18 * g * k, BEAM, a * g);
    }
  }
  const flash = Math.abs(face) > 0.9 ? (Math.abs(face) - 0.9) / 0.1 : 0;
  if (flash > 0) fxb.style({ blend: 'add', gain: 1.4, z: 0 }).rect(cx - 2, cy - 3, 5, 6, LH, 0.5 * flash);
}

/** @param {any} r @param {number} t */
function drawRain(r, t) {
  const fxb = r.fx;
  for (const sh of SHEETS) {
    fxb.style({ blend: 'alpha', lit: false, gain: 1, z: sh.z, air: true });
    for (let i = 0; i < sh.n; i++) {
      const x0 = hash2(i, sh.seed, 1) * SPAN_X, y0 = hash2(i, sh.seed, 2) * SPAN_Y;
      const x = ((x0 + sh.vx * t) % SPAN_X) - 20, y = ((y0 + sh.vy * t) % SPAN_Y) - 20;
      const xi = Math.round(x), yi = Math.round(y);
      const near = Math.hypot(xi - LANTERN_AT.x, yi - LANTERN_AT.y) < 46;
      const col = near ? 0xffd8a0 : RAIN[(i % 3)], a = near ? sh.alpha * 1.5 : sh.alpha;
      fxb.line(xi, yi, Math.round(xi + sh.dx), Math.round(yi + sh.dy), 1, col, a);
    }
  }
}

// ---- the town goes to bed: one lit window goes dark for part of the loop, a dark one lights for a while
const OFF_WIN = LIT_WINDOWS[3], ON_WIN = DARK_WINDOWS[17];
/** @param {any} r @param {number} t */
function drawSleepers(r, t) {
  const b = r.batch, zw = zOf(MID) - 0.004;
  if (t >= 3.6 && t < 6.4) {                                     // its lamp put out: dark glass, the frame still there
    const [x, y, w, h] = OFF_WIN;
    b.style({ z: zw, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' }).rect(x, y, w, h, RAMPS.glass[1]);
    b.rect(x + (w >> 1), y, 1, h, RAMPS.wood[1]); b.rect(x, y + Math.round(h * 0.42), w, 1, RAMPS.wood[1]);
  }
  if (t >= 0.6 && t < 4.4) {                                     // a lamp upstairs: a match first, the wick flares
    const [x, y, w, h] = ON_WIN;                                  // up, then it is turned down; it dims before it goes
    b.style({ z: zw, occ: 0, emisGI: null, outline: null, shade: 'flat' });
    if (t < 0.8) { b.style({ emis: 0 }).rect(x, y, w, h, RAMPS.glass[1]); b.style({ emis: 90 }).rect(x + 1, y + h - 3, 1, 2, RAMPS.warm[3]); }
    else {
      const flare = t < 1.0, dim = t >= 4.2;
      b.style({ emis: flare ? 90 : dim ? 45 : 70 }).rect(x, y, w, h, RAMPS.warm[flare ? 2 : dim ? 0 : 1]);
    }
    b.style({ emis: 0 }).rect(x + (w >> 1), y, 1, h, RAMPS.wood[1]);
  }
}

// ---- the gull on the near pile: it looks out to sea, turns its head to the town, and once a loop shakes the rain off
const GULL_AT = { x: fx(0.968), y: fy(0.462) };
/** @param {any} r @param {number} t */
function drawGull(r, t) {
  const b = r.batch, gx = GULL_AT.x, gy0 = GULL_AT.y;
  // every change is held in whole 0.2 s steps: the head turns through a held front view; the stretch sinks first
  // (anticipation), passes a half pose up, holds the V, passes the half pose down, and the wings land loose (settle)
  const front = (t >= 2.9 && t < 3.1) || (t >= 6.6 && t < 6.8);
  const look = t < 3.1 || t >= 6.8 ? -1 : 1;                     // -1 faces left (the town), +1 right (the sea)
  const crouch = t >= 4.8 && t < 5.0, full = t >= 5.2 && t < 5.4;
  const half = (t >= 5.0 && t < 5.2) || (t >= 5.4 && t < 5.6), droop = t >= 5.6 && t < 5.8;
  const lift = half || full, gy = gy0 - 1 + (crouch ? 1 : 0);
  const hb = crouch || droop ? 1 : 0;                             // the head sinks with the crouch and the settle
  b.style({ z: 0.3, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat' });
  const X = (/** @type {number} */ dx) => gx + dx;                // the body faces left; only the head turns
  const lh = crouch ? 2 : 3;                                      // the legs fold a px in the crouch
  b.rect(X(-2), gy0 - lh, 1, lh, LEG); b.rect(X(1), gy0 - lh, 1, lh, LEG); b.rect(X(-3), gy0 - 1, 2, 1, LEG); b.rect(X(0), gy0 - 1, 2, 1, LEG);
  // body: white breast and belly, a grey mantle over the back, black wingtips over the tail
  b.rect(X(-6), gy - 7, 12, 5, GULL[3]); b.rect(X(-5), gy - 8, 9, 1, GULL[3]); b.rect(X(-4), gy - 2, 8, 1, GULL[2]);
  if (!lift) { b.rect(X(-3), gy - 8, 10, 3, GULL[2]); b.rect(X(-1), gy - 9, 7, 1, GULL[2]); b.rect(X(-2), gy - 5, 8, 1, GULL[1]); }
  if (droop) { b.rect(X(-2), gy - 4, 9, 1, GULL[1]); b.rect(X(8), gy - 6, 3, 1, GULL_INK); }  // the wings land a px loose
  b.rect(X(5), gy - 8, 4, 2, GULL_INK); b.rect(X(8), gy - 7, 2, 1, GULL_INK); b.rect(X(6), gy - 5, 3, 1, GULL[3]);
  if (full) {                                                     // both wings raised in a V, tips black
    b.line(X(-2), gy - 8, X(1), gy - 17, 2, GULL[1]); b.line(X(1), gy - 17, X(2), gy - 19, 2, GULL_INK);
    b.line(X(1), gy - 8, X(6), gy - 17, 2, GULL[2]); b.line(X(6), gy - 17, X(8), gy - 19, 2, GULL_INK);
  } else if (half) {                                              // on the way up and down: half raised, spread back
    b.line(X(-2), gy - 8, X(0), gy - 13, 2, GULL[1]); b.line(X(0), gy - 13, X(1), gy - 14, 2, GULL_INK);
    b.line(X(1), gy - 8, X(7), gy - 12, 2, GULL[2]); b.line(X(7), gy - 12, X(9), gy - 13, 2, GULL_INK);
  }
  // neck and head
  const hx = X(-5), hy = gy - 12 + hb;
  b.rect(hx - 1, hy + 2, 4, 3, GULL[3]);
  b.rect(hx - 2, hy, 5, 3, GULL[3]); b.rect(hx - 1, hy - 1, 3, 1, GULL[3]);
  if (front) { b.rect(hx, hy + 2, 1, 2, BEAK); b.rect(hx - 1, hy, 1, 1, GULL_INK); b.rect(hx + 1, hy, 1, 1, GULL_INK); }
  else if (look < 0) { b.rect(hx - 5, hy + 1, 3, 1, BEAK); b.rect(hx - 3, hy + 2, 1, 1, BEAK); b.rect(hx - 1, hy, 1, 1, GULL_INK); }
  else { b.rect(hx + 3, hy + 1, 3, 1, BEAK); b.rect(hx + 3, hy + 2, 1, 1, BEAK); b.rect(hx + 1, hy, 1, 1, GULL_INK); }
}

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: BS.seed, rendererOptions: { depth: BS.stack.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
