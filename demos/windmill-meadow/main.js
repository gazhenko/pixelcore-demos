// @ts-check
// Windmill at Golden Hour — a post mill on a hill above a late-summer meadow, an hour before sunset.
// 560×240, an 8 s seamless loop. One wind from the left drives the grass, the crown, the washing and the sails.
// The plan (plan.json) gives the stack, the key and the regions; every surface is painted here from primitives.
import plan from './plan.json' with { type: 'json' };
import { createApp, setFrame, withUrlEnv, STEP, bakeScene, blockoutScene, buildPalette, registerPalette, rampFrom, rampAt,
  createWind, createLife, createField, createPart, createWarp, createSprite, Plate, ridgeline, scallopLine, skyGradient,
  maskSurface, reliefNormals, castKeyShade, bakeOcclusion, treeTrunk, crownMass, litRamp, mixRamps, paletteBudget,
  hash2, valueNoise, OCC_CAST, createWaveCloth, waveClothAt, waveClothDraw, makeStyle, cycle, wave, cloudField, createPuffs } from './engine/pixelcore.js';

const T = 8;  // THE LOOP, seconds
const W = 560, H = 240, S = setFrame(W, H);
const B = blockoutScene(plan, { view: [W, H] });
const SEED = 11;

// ---------------------------------------------------------------- ramps (dark → light; albedo is mid-tone)
const SKY = rampFrom([0x44527c, 0x52648c, 0x6e76a0, 0x9088aa, 0xb898aa, 0xdaac9c, 0xeec096, 0xf8dcaa], 14);
const CLOUD = [0x7a7092, 0x8c7c98, 0xb894a0, 0xe2ac88, 0xf6c890, 0xffe0aa];
const RIDGE = rampFrom([0x4a4660, 0x6a6480, 0x8c84a0, 0xaea0b0], 5);
const DOWNS = rampFrom([0x38402c, 0x55603e, 0x7a8052, 0x9e9a62], 6);
const HILLS = rampFrom([0x2c3620, 0x46542c, 0x66703a, 0x8c8a48, 0xb0a058], 7);
const FIELD = rampFrom([0x6a5a30, 0x9a8240, 0xc4a85a], 4);
const GRASS = rampFrom([0x2c2a20, 0x4a4634, 0x6a6446, 0x8c845a, 0xaca26c, 0xc6bc84, 0xe0d8a6], 8);
const GREEN = rampFrom([0x1e2618, 0x343e24, 0x4c5832, 0x667240, 0x848e54], 6);
const OAK = rampFrom([0x2c2220, 0x4a382c, 0x6a5038, 0x8a6a48, 0xa88658, 0xc6a474], 7);
const TAR = rampFrom([0x221e22, 0x3a3236, 0x544a4a, 0x6e6260], 5);
const CANVAS = rampFrom([0x5e5850, 0x8a8274, 0xb4aa96, 0xd6ccb4, 0xf0e8d4], 6);
const LEAF = rampFrom([0x18200e, 0x263418, 0x384a20, 0x4c6028, 0x627432, 0x7c8a3c], 7);
const BARK = rampFrom([0x241c18, 0x3a2e26, 0x524236, 0x6c5a48], 5);
const STONE = rampFrom([0x5c5448, 0x7c7262, 0x9c907a, 0xbaac92, 0xd4c6aa], 6);
const SLATE = rampFrom([0x2e2c34, 0x44404a, 0x5c5660, 0x766e74], 5);
const LINEN = rampFrom([0x84848e, 0xb2b4bc, 0xdcdee2, 0xfaf8f2], 5);  // cool white: off the ochre grass by hue as well as value
const BLUE = rampFrom([0x2c3a5a, 0x46608a, 0x6a88b0], 4);
const RED = rampFrom([0x5a2420, 0x8a3a2c, 0xb45a40], 4);
const FLOWER = { poppy: [0x8a2418, 0xc8402a], scab: [0x6a5a9a, 0x9a86c4], yarrow: [0xc8c0a8, 0xeee6d0], rag: [0xb08420, 0xe8b838] };
const BIRD = [0x342c3a, 0x8a6a62];  // body and leading edge dark, the trailing edge warm where the low sun comes through

// ---------------------------------------------------------------- the light
const ENV0 = B.stack.apply({ ...B.env, palette: 'scene', loop: T, bloom: { halo: 0 }, lights: { dither: 0.02 } });
ENV0.ambient = { ...ENV0.ambient, near: [0.12, 0.13, 0.31], far: [0.13, 0.13, 0.23], form: 0.45 };  // the sky fill models what the key misses
ENV0.gi = { ...(ENV0.gi ?? {}), far: 0.3 };
ENV0.sky = { top: [0.22, 0.26, 0.45], bottom: [0.55, 0.45, 0.5] };
ENV0.sun = { ...ENV0.sun, farShadow: 0.08 };
ENV0.litClamp = 1;
ENV0.sun.intensity = 1.9;
ENV0.sun.face = 0.2;  // the sun is a little behind: fronts that face the viewer sit in the cool fill, flanks toward it glow
ENV0.fog = { ...ENV0.fog, near: [0.52, 0.4, 0.27], density: 0.42, form: 0.65, layers: {
  bg1: { ...ENV0.fog.layers.bg1, density: 0.3 }, bg2: { ...ENV0.fog.layers.bg2, density: 0.42 }, bg3: { ...ENV0.fog.layers.bg3, density: 0.52 } } };
const ENV = withUrlEnv(ENV0);
const SUN = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * (1 + (ENV.sun.wrap ?? 0.9) * 0.75));
const DIR = ENV.sun.dir;  // the way the light travels: right and a little down

const fogOf = (/** @type {string} */ k) => ENV.fog?.layers?.[k]?.color ?? ENV.fog?.far ?? [0.8, 0.55, 0.3];
const o7 = { steps: 7, from: 0, to: 1, litClamp: ENV.litClamp };
const PAL_SPEC = { ramps: [
  SKY, CLOUD, RIDGE, DOWNS, HILLS, FIELD, GRASS, GREEN, OAK, TAR, CANVAS, LEAF, BARK, STONE, SLATE, LINEN, BLUE, RED,
  FLOWER.poppy, FLOWER.scab, FLOWER.yarrow, FLOWER.rag, BIRD,
  ...mixRamps([GRASS.slice(1, 7), GREEN.slice(1, 5), OAK.slice(1, 6), CANVAS.slice(1, 6), LEAF.slice(1, 6), STONE.slice(1, 6)], [SUN], { ...o7, fill: ENV.ambient.near }),
  litRamp(GRASS.slice(1, 7), SUN, { ...o7, fill: ENV.ambient.near, fog: ENV.fog.near, fogAmount: 0.15 }),
  litRamp(SLATE, SUN, { ...o7, steps: 5, fill: ENV.ambient.near }),
  litRamp(TAR, SUN, { ...o7, steps: 5, fill: ENV.ambient.near }),
  litRamp(LINEN, SUN, { ...o7, steps: 5, fill: ENV.ambient.near }),
  litRamp(HILLS.slice(1, 6), SUN, { ...o7, steps: 7, fill: ENV.ambient.far, fog: fogOf('bg1'), fogAmount: 0.22 }),
  litRamp(FIELD, SUN, { ...o7, steps: 5, fill: ENV.ambient.far, fog: fogOf('bg1'), fogAmount: 0.22 }),
  litRamp(DOWNS.slice(1, 5), SUN, { ...o7, steps: 6, fill: ENV.ambient.far, fog: fogOf('bg2'), fogAmount: 0.45 }),
  litRamp(FIELD, SUN, { ...o7, steps: 4, fill: ENV.ambient.far, fog: fogOf('bg2'), fogAmount: 0.45 }),
  litRamp(RIDGE, SUN, { ...o7, steps: 6, fill: ENV.ambient.far, fog: fogOf('bg3'), fogAmount: 0.68 }),
] };
const BUDGET = paletteBudget(PAL_SPEC);
registerPalette('scene', buildPalette(PAL_SPEC));

// ---------------------------------------------------------------- the ground line of the meadow (play plane)
const GPTS = [[-0.1, 0.785], [0, 0.77], [0.2, 0.742], [0.42, 0.672], [0.6, 0.632], [0.76, 0.672], [0.9, 0.718], [1, 0.74], [1.1, 0.75]].map(([x, y]) => [x * W, y * H]);
/** the meadow's top edge at x (px), Catmull-Rom through GPTS @param {number} x */
function groundY(x) {
  let i = 1;
  while (i < GPTS.length - 2 && GPTS[i + 1][0] < x) i++;
  const p0 = GPTS[i - 1], p1 = GPTS[i], p2 = GPTS[i + 1], p3 = GPTS[Math.min(GPTS.length - 1, i + 2)];
  const t = (x - p1[0]) / (p2[0] - p1[0]), t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
}
const GY = new Float32Array(W); for (let x = 0; x < W; x++) GY[x] = groundY(x);
const gyAt = (/** @type {number} */ x) => GY[Math.max(0, Math.min(W - 1, Math.round(x)))];
/** depth of a ground row: 0 at the horizon line (y 150) … 1 at the frame's foot */
const nearOf = (/** @type {number} */ y) => Math.max(0, Math.min(1, (y - 150) / (H - 150)));
/** z of the ground: behind the play plane (> 0.58), so the occ byte there is KEY SHADE (cast shadows land on it) */
const groundZ = (/** @type {number} */ y) => 0.612 - 0.024 * nearOf(y);
/** z of a thing standing on the ground with its foot at row y */
const standZ = (/** @type {number} */ y) => 0.5 - 0.06 * nearOf(y);

// places (px)
const MILL = { x: 336, foot: Math.round(groundY(336)) + 1, hubX: 341, hubY: 93, r: 52 };
const TREE = { x: 108, foot: Math.round(groundY(108)) + 1 };
const COT = { x0: 452, x1: 520, foot: 190 };
const FENCE = { x0: -2, x1: 250, foot: 207 };
const LINE = { x0: 402, x1: 452, y0: 169, y1: 172, sag: 3, foot: 187 };

/** casters for the projected ground shadow: id → foot row (a mask is filled while painting) */
const CASTER = new Uint8Array(W * H);
/** @type {Record<number, number>} */ const CASTER_FOOT = {};
/** @param {any} pb @param {number} id @param {number} foot */
function markCasters(pb, id, foot, x0 = 0, y0 = 0, x1 = W, y1 = H, zMax = 0.56) {
  CASTER_FOOT[id] = foot;
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) {
    const i = (y * W + x) * 4;
    if (pb.aux[i] !== 0 && pb.aux[i] <= Math.round(zMax * 255) && CASTER[y * W + x] === 0) CASTER[y * W + x] = id;
  }
}

// ---------------------------------------------------------------- painters
/** @param {any} pb @param {number} x @param {number} y @param {number} c @param {number} nx @param {number} ny */
const px = (pb, x, y, c, nx, ny) => { pb.brush({ nx, ny }).put(x, y, c); };

/** the sky: bands with a glow round the low sun at the left (unlit, exact colours) */
function paintSky(/** @type {any} */ L) {
  L.brush({ z: 1, occ: 0 });
  skyGradient(L, 0, 0, W, Math.round(H * 0.66), SKY, { seam: 4, warp: 10, warpFreq: 0.008, curve: 0.8, seed: SEED, glow: { x: -20, y: 98, r: 230, ry: 70, steps: 2.5 } });
  // high cirrus a step or two off the sky, in long streets: the empty upper sky gets large soft structure
  const P = new Plate(W, H);
  cloudField(P, { top: 4, bottom: 66, cover: 0.4, cell: [190, 7], tones: { shade: 1, body: 2, lit: 3, rim: 4 }, light: [-1, 0.6], belly: 1, soft: 0.7, seed: SEED + 5 });
  P.flush(L, [SKY[2], SKY[2], SKY[4], SKY[6]]);
  // a second, higher field of mackerel streaks: darker, wider, a lilac step off the upper sky (two heights read as depth)
  const Q = new Plate(W, H);
  cloudField(Q, { top: 2, bottom: 54, cover: 0.3, cell: [150, 9], tones: { shade: 1, body: 2, lit: 3, rim: 4 }, light: [-1, 0.6], belly: 1, soft: 0.6, seed: SEED + 9 });
  Q.flush(L, [CLOUD[0], CLOUD[1], CLOUD[2], CLOUD[3]]);
}

/** a far plane: rolling LOBES, back to front, each its own form (its top edge a silhouette on the lobe behind, its
 *  normals from its own slope: flanks toward the low sun lit, the lee turned away), copses of round crowns, fields
 *  and hedgerows that follow the contour. Every term is a function of the layer's own px (rigid).
 * @param {any} L @param {{ lobes: { base: number, amp: number, freq: number, seed: number }[], ramp: number[], body: number,
 *   z: number, seed: number, copses?: { x0: number, x1: number, r: number[], lobe: number }[], fields?: number, reach: number }} o */
function paintFar(L, o) {
  const NL = o.lobes.length, tops = o.lobes.map((lb) => {
    const t = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const v = 0.6 * valueNoise(x * lb.freq, 0.5, lb.seed) + 0.3 * valueNoise(x * lb.freq * 2.3, 1.5, lb.seed + 1) + 0.1 * valueNoise(x * lb.freq * 5, 2.5, lb.seed + 2);
      t[x] = (lb.base - lb.amp * (v * 2 - 1)) * H;
    }
    return t;
  });
  const owner = new Int8Array(W * H).fill(-1);
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    for (let k = NL - 1; k >= 0; k--) if (y >= Math.round(tops[k][x])) { owner[y * W + x] = k; break; }
  }
  const P = new Plate(W, H);
  for (let i = 0; i < W * H; i++) if (owner[i] >= 0) P.d[i] = 1;
  const zb = o.z;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = owner[y * W + x]; if (k < 0) continue;
    const t = tops[k], d = y - t[x], sl = (t[Math.min(W - 1, x + 4)] - t[Math.max(0, x - 4)]) / 8;  // + = the ground falls to the right
    // the lobe's form: near its top the normal follows the slope; deeper it faces the viewer, a little up
    const reach = 16 + 10 * k, f = Math.max(0, 1 - d / reach);
    // the body of a lobe rolls too: swells across it, their flanks toward the sun lit, their lee turned away
    const sw = (xx) => valueNoise(xx * 0.013, (y - t[x]) * 0.02 + k * 5, o.seed + 21) + 0.12 * valueNoise(xx * 0.04, (y - t[x]) * 0.05 + k * 3, o.seed + 23);
    const roll = (sw(x + 3) - sw(x - 3)) / (6 * 0.013);  // in noise units: + = the swell falls to the right here
    const nxDeep = Math.max(-0.67, Math.min(0.34, -0.3 + roll * 1.1));
    let nx = Math.max(-0.8, Math.min(0.5, -sl * 2.2 - 0.25 + roll * 0.8)) * f + nxDeep * (1 - f), ny = -0.5 * f - 0.3 * (1 - f);
    // three facet levels, so the key gives flat tones and no rings
    nx = Math.round(nx * 3) / 3; ny = Math.round(ny * 3) / 3;
    let step = o.body + (k === NL - 1 ? 0 : k % 2 ? 1 : -0) + (d < 2 ? 1 : 0);
    let ramp = o.ramp;
    if (o.fields && d > 3) {  // fields: bands along the contour, their ends cut on a slant, hedges between them
      const dd = d + 4 * valueNoise(x * 0.012, k, o.seed + 7), band = Math.floor(dd / o.fields);
      const cell = Math.floor((x + dd * 2.2 + 30 * valueNoise(band, k, o.seed + 9)) / (70 + 40 * hash2(band, k, o.seed)));
      const kind = hash2(cell, band * 7 + k, o.seed + 5);
      const hedge = (dd % o.fields) < 1.5 && hash2(Math.floor(x / 9), band + 31 * k, o.seed + 11) < 0.75;
      if (hedge) { step = o.body - 1; ny = -0.3; nx = -0.2; }
      else if (kind < 0.3) { ramp = FIELD; step = 1 + (kind < 0.12 ? 1 : 0); }
      else if (kind < 0.45) step = o.body + 1;
    }
    L.brush({ z: zb - 0.004 * k, occ: 0 });
    px(L, x, y, rampAt(ramp, step), nx, ny);
  }
  // copses: clusters of round crowns standing on a lobe, lit on the left, dark on the right
  for (const c of o.copses ?? []) {
    const t = tops[c.lobe];
    for (let x = c.x0; x < c.x1; x += 2 + Math.floor(hash2(x, 1, o.seed) * c.r[1])) {
      if (hash2(x, 3, o.seed) < 0.07) { x += 3 + Math.floor(hash2(x, 4, o.seed) * 7); continue; }  // a gap in the hedge-row
      const tall = hash2(x, 5, o.seed) < 0.15 ? 1.45 : 1;  // now and then a tree stands over the row
      const r = (c.r[0] + hash2(x, 2, o.seed) * (c.r[1] - c.r[0])) * tall, cy = t[Math.max(0, Math.min(W - 1, x))] + 1 - r * 0.6;
      for (let yy = Math.floor(cy - r); yy <= Math.ceil(cy + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
        const u = (xx + 0.5 - x) / r, v = (yy + 0.5 - cy) / (r * 0.9);
        if (u * u + v * v > 1 || xx < 0 || xx >= W || yy < 0 || yy >= H) continue;
        L.brush({ z: zb - 0.004 * c.lobe - 0.006, occ: 0 });
        const lit = u < -0.2 && v < 0.3, shade = u > 0.25 || v > 0.55;
        px(L, xx, yy, rampAt(o.ramp, o.body - 1 + (lit ? 1 : 0)), lit ? -0.75 : shade ? 0.6 : -0.1, lit ? -0.4 : shade ? 0.2 : -0.3);
        P.put(xx, yy, 1);
      }
    }
  }
  // (no castKeyShade: under a key this low the lobes' own lee is in their normals; a cast between lobes cut wedges)
}

/** the meadow: a ground seen from above, its slope modelled by the key, tufts that shrink toward the crest */
function paintMeadow(/** @type {any} */ L) {
  const seed = SEED + 40;
  // the ground body
  for (let x = 0; x < W; x++) {
    const g = Math.ceil(GY[x]), slope = (GY[Math.min(W - 1, x + 3)] - GY[Math.max(0, x - 3)]) / 6;
    for (let y = g; y < H; y++) {
      const n = nearOf(y), patch = valueNoise(x * 0.06, y * 0.03, seed), green = valueNoise(x * 0.01 + 9, y * 0.03, seed + 1);
      const nx = Math.max(-0.8, Math.min(-0.2, slope * 1.2 * (1 - 0.5 * n) - 0.6)), ny = -0.5;
      L.brush({ z: groundZ(y), occ: 0 });
      const c = green > 0.8 ? rampAt(GREEN, 4) : rampAt(GRASS, 3 + (patch > 0.55 ? 1 : 0) - (patch < 0.25 ? 1 : 0));
      px(L, x, y, c, nx, ny);
    }
  }
  // tufts, far to near, each a fan of 2–4 blades: left blades face the low sun, right ones turn away
  for (let y = 148; y < H + 6; y++) {
    const n = nearOf(y), gap = 2 + Math.round(3 * n), hTuft = 2 + 9 * n * n + 2 * n;
    for (let x0 = -4; x0 < W + 4; x0 += gap) {
      const x = x0 + Math.floor(hash2(x0, y, seed + 2) * gap);
      if (y < GY[Math.max(0, Math.min(W - 1, x))] + 1) continue;
      if (n < 0.06 || hash2(x, y, seed + 3) > 0.3 + 0.4 * n) continue;
      const green = hash2(x >> 2, y, seed + 12) < 0.22;
      const ramp = green ? GREEN : GRASS, base = green ? 3 : 3 + (valueNoise(x * 0.02, y * 0.04, seed + 6) > 0.5 ? 1 : 0);
      const th = Math.max(2, Math.round(hTuft * (0.6 + 0.6 * hash2(x, y, seed + 4)))), blades = 2 + Math.floor(hash2(y, x, seed + 5) * (n > 0.4 ? 3 : 2));
      L.brush({ z: groundZ(y) - 0.004, occ: 0 });
      for (let b = 0; b < blades; b++) {
        const bx = x + b - (blades >> 1), lean = (b - (blades - 1) / 2) * 0.35 + 0.25;
        const side = b < blades / 2 ? -1 : 1;
        for (let k = 0; k < th; k++) {
          const yy = y - k, xx = Math.round(bx + lean * k * (k / th));
          const tip = n > 0.45 && k >= th - Math.max(1, th >> 2), step = base + (tip ? 1 : 0) - (n > 0.45 && k < th / 4 ? 1 : 0);
          px(L, xx, yy, rampAt(ramp, step), side < 0 ? -0.62 : -0.25, side < 0 ? -0.42 : -0.55);
        }
      }
      // wildflowers in drifts on the near meadow
      if (n > 0.25 && valueNoise(x * 0.025, y * 0.06, seed + 8) > 0.58 && hash2(x, y, seed + 9) < 0.18) {
        const kinds = [FLOWER.poppy, FLOWER.scab, FLOWER.yarrow, FLOWER.rag], f = kinds[Math.floor(hash2(x, y, seed + 10) * 4)];
        const fx = x + Math.round(0.25 * th), fy = y - th - 1;
        px(L, fx, fy, f[0], -0.5, -0.6); px(L, fx + 1, fy, f[1], -0.5, -0.6);
        if (n > 0.6) { px(L, fx, fy - 1, f[1], -0.5, -0.6); px(L, fx + 1, fy - 1, f[1], -0.5, -0.6); }
      }
    }
  }
}

/** tufts in front of a foot, on the play layer, so a thing stands IN the grass @param {any} L */
function footTufts(L, x0, x1, foot, seed) {
  for (let x = x0; x <= x1; x += 2) {
    if (hash2(x, foot, seed) < 0.3) continue;
    const y = Math.round(Math.max(foot, gyAt(x) + 1)) + 1, th = 2 + Math.floor(hash2(x, 1, seed) * 3);
    L.brush({ z: standZ(y) - 0.03, occ: 0 });
    for (let k = 0; k < th; k++) px(L, x + (k > 1 ? 1 : 0), y - k, rampAt(GRASS, 3 + (k === th - 1 ? 1 : 0)), x % 4 ? -0.6 : 0.5, -0.5);
  }
}

/** a lapped-board face: horizontal weatherboards (a lip lit, its underside a step back) @param {any} L */
function boardFace(L, poly, z, nx0, body, seed, lap = 3) {
  const xs = poly.filter((/** @type {any} */ _, /** @type {number} */ i) => i % 2 === 0), ys = poly.filter((/** @type {any} */ _, /** @type {number} */ i) => i % 2 === 1);
  const minX = Math.floor(Math.min(...xs)), maxX = Math.ceil(Math.max(...xs)), minY = Math.floor(Math.min(...ys)), maxY = Math.ceil(Math.max(...ys));
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    if (!inPoly(poly, x + 0.5, y + 0.5)) continue;
    const r = (y - minY) % lap, lip = r === lap - 1, board = Math.floor((y - minY) / lap);
    const wear = hash2(Math.floor(x / 7) + board * 3, board, seed) < 0.18 ? -1 : 0;
    L.brush({ z: z + (lip ? -0.004 : 0), occ: OCC_CAST });
    px(L, x, y, rampAt(OAK, body + wear + (lip ? -1 : 0)), nx0, lip ? 0.55 : -0.3);  // the lap: a dark underside row, the board tilted up to the sky
  }
}
/** even-odd point in polygon (flat list) */
function inPoly(/** @type {number[]} */ p, /** @type {number} */ x, /** @type {number} */ y) {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
/** a timber line w px thick between two points, normal facing `side` @param {any} L */
function timber(L, x0, y0, x1, y1, w, ramp, body, z, occ = OCC_CAST) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const ox = -dy / len, oy = dx / len;  // across
  L.brush({ z, occ });
  for (let i = 0; i <= n; i++) {
    const t = i / (n || 1), cx = x0 + dx * t, cy = y0 + dy * t;
    for (let k = 0; k < w; k++) {
      const off = k - (w - 1) / 2, lit = w > 1 ? (ox * off < 0 || (ox === 0 && off < 0)) : true;
      px(L, Math.round(cx + ox * off), Math.round(cy + oy * off), rampAt(ramp, body + (lit ? 1 : 0)), lit ? -0.7 : 0.55, lit ? -0.3 : 0.2);
    }
  }
}

/** the post mill: trestle, post, buck of lapped boards (a lit side toward the sun, the breast in half light), cap, ladder */
function paintMill(/** @type {any} */ L) {
  const f = MILL.foot, z = standZ(f);
  // ladder and tail pole run down the back (left) to the ground
  timber(L, 317, 117, 293, f + 1, 2, OAK, 2, z + 0.02);
  timber(L, 321, 117, 298, f + 2, 1, OAK, 2, z + 0.02);
  for (let k = 1; k < 9; k++) { const t = k / 9; timber(L, Math.round(317 - 24 * t), Math.round(117 + (f - 116) * t), Math.round(321 - 23 * t), Math.round(117 + (f - 115) * t), 1, OAK, 3, z + 0.021); }
  timber(L, 322, 120, 288, f - 2, 2, OAK, 1, z + 0.015);  // tail pole
  // trestle: crosstrees on brick piers, quarter bars to the post
  L.brush({ z: z + 0.01, occ: OCC_CAST });
  for (const bx of [318, 352]) for (let y = f - 3; y <= f; y++) for (let x = bx - 2; x <= bx + 2; x++) px(L, x, y, rampAt(STONE, 2 + ((x + y) % 3 === 0 ? 1 : 0)), x < bx ? -0.6 : 0.4, -0.3);
  timber(L, 315, f - 4, 357, f - 4, 2, OAK, 1, z + 0.008);
  timber(L, 320, f - 5, 334, 134, 2, OAK, 2, z + 0.006);
  timber(L, 352, f - 5, 339, 134, 2, OAK, 1, z + 0.006);
  // the post: round, lit on its left
  for (let y = 122; y < f - 3; y++) for (let x = 334; x <= 339; x++) {
    L.brush({ z: z, occ: OCC_CAST });
    const u = (x - 334) / 5;
    px(L, x, y, rampAt(OAK, u < 0.3 ? 3 : u < 0.7 ? 2 : 1), u < 0.3 ? -0.8 : u < 0.7 ? -0.1 : 0.7, 0);
  }
  // the buck: side face toward the sun (narrow, lit) + breast (front)
  const top = 79, bot = 124;
  boardFace(L, [313, top + 3, 324, top, 324, bot, 313, bot - 2], z - 0.02, -0.85, 3, SEED + 1);
  boardFace(L, [324, top, 360, top + 2, 360, bot + 1, 324, bot], z - 0.03, 0.2, 3, SEED + 2);
  // corner post where the faces meet (catches the rim)
  timber(L, 324, top, 324, bot, 1, OAK, 4, z - 0.035);
  // the cap: a curved roof, tarred, banded round its curve
  L.brush({ z: z - 0.035, occ: OCC_CAST });
  for (let x = 310; x <= 363; x++) {
    const u = (x - 336.5) / 27, rise = 11 * Math.sqrt(Math.max(0, 1 - u * u));
    for (let y = Math.round(top + 2 - rise); y <= top + 2; y++) {
      const band = u < -0.45 ? 3 : u < 0.05 ? 2 : u < 0.55 ? 1 : 0;
      const nx = u < -0.45 ? -0.85 : u < 0.05 ? -0.35 : u < 0.55 ? 0.3 : 0.75;
      const seam = (x - 310) % 6 === 0 ? -1 : 0;
      px(L, x, y, rampAt(TAR, band + seam + 1), nx, -0.45);
    }
  }
  // eaves line under the cap
  for (let x = 311; x <= 362; x++) { L.brush({ z: z - 0.036, occ: OCC_CAST }); px(L, x, top + 3, rampAt(OAK, 1), 0, 0.8); }
  // breast details: the windshaft's boss and a door on the side
  L.brush({ z: z - 0.04, occ: OCC_CAST });
  for (let y = MILL.hubY - 4; y <= MILL.hubY + 4; y++) for (let x = MILL.hubX - 4; x <= MILL.hubX + 4; x++) {
    const d = Math.hypot(x - MILL.hubX, y - MILL.hubY); if (d > 4.2) continue;
    px(L, x, y, rampAt(TAR, d < 2 ? 2 : 1), (x - MILL.hubX) / 5, (y - MILL.hubY) / 5);
  }
  L.brush({ z: z - 0.032, occ: OCC_CAST });
  for (let y = 105; y <= 121; y++) for (let x = 316; x <= 320; x++) px(L, x, y, rampAt(OAK, x === 316 ? 2 : 1), x === 316 ? -0.7 : 0.3, 0);
  for (let y = 98; y <= 103; y++) for (let x = 345; x <= 349; x++) px(L, x, y, rampAt(TAR, y === 98 ? 1 : 0), 0, 0.4);  // a small dark window
  footTufts(L, 286, 360, f, SEED + 7);
}

/** the sails: four stocks, a lattice of bars with canvas spread on the trailing side. Painted on their own sprite,
 *  pre-turned by createPart; each canvas cell is a small pillow and each bar a ridge, so every step is re-lit. */
function paintSails() {
  const R = MILL.r, N = R * 2 + 5, C = N >> 1, A = createSprite(N, N, { z: standZ(MILL.foot) - 0.07, occ: OCC_CAST });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + 0.5 - C - 0.5, dy = y + 0.5 - C - 0.5;
    for (let a = 0; a < 4; a++) {
      const ang = a * Math.PI / 2, ca = Math.cos(ang), sa = Math.sin(ang);
      const along = dx * ca + dy * sa, across = -dx * sa + dy * ca;  // along the stock, across it
      if (along < 3 || along > R) continue;
      const stock = Math.abs(across) < 1.1;
      const inSail = along > 11 && across > 0.9 && across < 10.5;
      if (!stock && !inSail) continue;
      let c, nx = 0, ny = 0;
      if (stock) { c = rampAt(OAK, across < 0 ? 3 : 2); nx = across < 0 ? -0.5 : 0.5; ny = 0; }
      else {
        const bar = (Math.floor(along) % 5) === 0, hem = across > 9.4;
        if (bar || hem) { c = rampAt(OAK, 3); nx = -0.4; ny = -0.4; }
        else {
          const cu = ((along % 5) / 5) - 0.5, cv = (across - 5.5) / 5;  // a pillow per cell
          c = rampAt(CANVAS, 3 - (cu > 0.25 ? 1 : 0));
          nx = cu * 0.9; ny = cv * 0.5;
        }
      }
      // normals live in the arm's frame: turn them into the sprite's
      const wx = nx * ca - ny * sa, wy = nx * sa + ny * ca;
      A.brush({ nx: wx, ny: wy, mat: inSail && !stock ? { transl: 0.45 } : null }).put(x, y, /** @type {number} */ (c));
      break;
    }
  }
  return { art: A, pivot: [C, C] };
}

/** the lone oak: a flared trunk with limbs and a broad crown of clumps, light through its leaves at the rim */
function paintTree(/** @type {any} */ L) {
  const f = TREE.foot, z = standZ(f);
  L.brush({ z: z, occ: OCC_CAST, mat: null });
  const t = treeTrunk(L, { x: TREE.x, y: f, h: 62, w: 8, top: 4, lean: 3, bend: -2, flare: 5, knees: 2, limbs: 5, reach: 0.42, ramp: BARK, seed: SEED + 20, body: 2 });
  L.brush({ z: z - 0.02, occ: OCC_CAST, mat: { transl: 0.12 } });
  const cl = [[108, 96, 42, 26], [76, 110, 24, 16], [140, 108, 26, 17], [92, 82, 24, 16], [126, 80, 24, 17], [108, 72, 20, 12], [62, 120, 14, 9], [156, 122, 14, 9]];
  cl.forEach(([cx, cy, rx, ry], i) => crownMass(L, { x: cx, y: cy, rx, ry, ramp: LEAF, seed: SEED + 30 + i, clumps: 5, gaps: 0.18, droop: 0.3, flat: 0.25, marks: 0.1, body: 3 }));  // few 2 px marks: the clumps carry the crown
  L.brush({ mat: null });
  for (let k = 0; k < t.tips.length; k += 2) { /* limbs end inside the crown */ }
  footTufts(L, TREE.x - 12, TREE.x + 12, f, SEED + 8);
}

/** the miller's cottage: a lit gable toward the sun, the long wall in half light, a slate roof and a chimney */
function paintCottage(/** @type {any} */ L) {
  const f = COT.foot, z = standZ(f), eave = 166, peakX = 463, peakY = 149, gx1 = 474, x1 = 518;
  // gable wall (faces left, into the sun): coursed limestone
  for (let y = peakY + 1; y <= f; y++) for (let x = COT.x0; x <= gx1; x++) {
    const inG = y >= eave || (Math.abs(x - peakX) <= (y - peakY) * (11 / 17));
    if (!inG) continue;
    const course = Math.floor(y / 4), joint = y % 4 === 0 || ((x + course * 3) % 7 === 0);
    L.brush({ z: z - 0.01, occ: OCC_CAST });
    px(L, x, y, rampAt(STONE, joint ? 1 : 2 + (hash2(Math.floor((x + course * 3) / 7), course, SEED) < 0.25 ? 1 : 0)), -0.85, joint ? 0.2 : -0.05);
  }
  // the long wall (faces the viewer, away from the key)
  for (let y = eave; y <= f; y++) for (let x = gx1 + 1; x <= x1; x++) {
    const course = Math.floor(y / 4), joint = y % 4 === 0 || ((x + course * 4) % 8 === 0);
    L.brush({ z: z - 0.005, occ: OCC_CAST });
    px(L, x, y, rampAt(STONE, joint ? 1 : 2 + (hash2(Math.floor((x + course * 4) / 8), course, SEED + 1) < 0.2 ? 1 : 0)), 0.35, joint ? 0.2 : 0);
  }
  // openings: a door and a window on the long wall, a small window in the gable (dark recesses with a lit reveal)
  const hole = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ w, /** @type {number} */ h, /** @type {number[]} */ ramp, /** @type {number} */ body) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      L.brush({ z: z - 0.012, occ: OCC_CAST });
      px(L, x, y, rampAt(ramp, x === x0 ? body + 1 : body), x === x0 ? -0.7 : 0.2, y === y0 ? 0.6 : 0);
    }
  };
  hole(484, 176, 7, 14, OAK, 1);
  hole(499, 172, 7, 6, TAR, 0);
  hole(460, 172, 5, 6, TAR, 0);
  for (let x = 498; x <= 506; x++) { L.brush({ z: z - 0.014, occ: OCC_CAST }); px(L, x, 178, rampAt(STONE, 4), -0.2, -0.8); }  // sill
  // roof: slates in courses on a plane pitched up, the barge edge over the gable catching the rim
  const roof = [peakX, peakY, 510, peakY, x1 + 3, eave + 1, gx1 + 1, eave + 1];
  for (let y = peakY; y <= eave + 1; y++) for (let x = peakX - 2; x <= x1 + 4; x++) {
    if (!inPoly(roof, x + 0.5, y + 0.5)) continue;
    const r = (y - peakY) % 3, sl = Math.floor((x + Math.floor((y - peakY) / 3) * 2) / 4);
    L.brush({ z: z - 0.02, occ: OCC_CAST });
    px(L, x, y, rampAt(SLATE, r === 2 ? 0 : 1 + (hash2(sl, Math.floor((y - peakY) / 3), SEED + 2) < 0.3 ? 1 : 0)), 0.15, r === 2 ? 0.3 : -0.7);
  }
  // barge boards along the gable's two edges
  timber(L, peakX, peakY - 1, COT.x0 - 2, eave + 2, 2, SLATE, 2, z - 0.022);
  timber(L, peakX, peakY - 1, gx1 + 2, eave + 2, 1, SLATE, 1, z - 0.022);
  // chimney at the far end of the ridge
  for (let y = 140; y < peakY + 2; y++) for (let x = 500; x <= 506; x++) {
    L.brush({ z: z - 0.025, occ: OCC_CAST });
    const lit = x < 502;
    px(L, x, y, rampAt(STONE, y < 142 ? 1 : lit ? 3 : 2), lit ? -0.8 : 0.4, y < 142 ? -0.6 : 0);
  }
  // the washing line (a rope, sagging) and its pole
  for (let x = LINE.x0 + 1; x <= LINE.x1 - 1; x++) { L.brush({ z: standZ(LINE.foot) - 0.035, occ: 0 }); px(L, x, Math.round(lineY(x)), rampAt(LINEN, 1), 0, -0.6); }
  timber(L, LINE.x0, LINE.y0 - 3, LINE.x0, LINE.foot, 2, OAK, 2, standZ(LINE.foot) - 0.03);
  footTufts(L, COT.x0 - 2, x1 + 3, f, SEED + 9);
  footTufts(L, LINE.x0 - 4, LINE.x0 + 4, LINE.foot, SEED + 10);
}

/** the fence: posts (each its own lean and height) and two rails, along the near meadow */
function paintFence(/** @type {any} */ L) {
  const f = FENCE.foot, z = standZ(f) - 0.01;
  let i = 0;
  for (let x = FENCE.x0 + 6; x < FENCE.x1; x += 22 + Math.floor(hash2(i, 3, SEED) * 5), i++) {
    const h = 13 + Math.floor(hash2(i, 1, SEED) * 3), lean = hash2(i, 2, SEED) < 0.3 ? 1 : 0;
    for (let k = 0; k < h; k++) for (let w = 0; w < 3; w++) {
      L.brush({ z, occ: OCC_CAST });
      const xx = x + w + (k > h * 0.6 ? lean : 0);
      px(L, xx, f - k, rampAt(OAK, (w === 0 ? 3 : w === 1 ? 2 : 1) + (k === h - 1 ? 1 : 0) - (k < 2 ? 1 : 0)), w === 0 ? -0.8 : w === 1 ? -0.1 : 0.6, k === h - 1 ? -0.7 : 0);
    }
  }
  for (const [ry, dy] of [[f - 10, 0.35], [f - 5, 0.2]]) {
    for (let x = FENCE.x0; x < FENCE.x1 - 6; x++) {
      const y = Math.round(ry + Math.sin(x * 0.045) * 0.6 + dy * Math.sin(x * 0.11));
      L.brush({ z: z - 0.004, occ: OCC_CAST });
      px(L, x, y, rampAt(OAK, 3 - ((x >> 3) % 5 === 0 ? 1 : 0)), -0.2, -0.75);
      px(L, x, y + 1, rampAt(OAK, 1), 0.1, 0.7);
    }
  }
  footTufts(L, FENCE.x0, FENCE.x1, f, SEED + 11);
}

/** the near grass on the fore plane: a dense mass of blades and seed heads, backlit (light through them), the darkest
 *  of the frame; blades lean right, the way the wind blows */
function paintFore(/** @type {any} */ L) {
  const seed = SEED + 60;
  const edge = (/** @type {number} */ x) => 216 + 5 * valueNoise(x * 0.025, 0, seed) - 3 * valueNoise(x * 0.09, 1, seed) + (x < 100 ? -(100 - x) * 0.2 : 0) + (x > 460 ? -(x - 460) * 0.16 : 0);
  const blade = (/** @type {number} */ x, /** @type {number} */ base, /** @type {number} */ tall, /** @type {number[]} */ ramp, /** @type {number} */ body, /** @type {number} */ bend, /** @type {number} */ zz, /** @type {boolean} */ wide) => {
    for (let k = 0; k < tall; k++) {
      const y = base - k, xx = Math.round(x + bend * k * k / tall), up = k / tall;
      L.brush({ z: zz, occ: 0, mat: { transl: 0.45 } });
      px(L, xx, y, rampAt(ramp, body + (up > 0.55 ? 1 : 0) + (up > 0.85 ? 1 : 0)), -0.8, -0.25);
      if (wide && up < 0.8) px(L, xx + 1, y, rampAt(ramp, body - (up < 0.4 ? 1 : 0)), 0.45, -0.15);
    }
  };
  // the mass: short blades packed from the frame's foot, darkest low
  for (let x = -4; x < W + 4; x++) for (let r = 0; r < 3; r++) {
    const top = edge(x) + 3 + r * 6 + 3 * hash2(x, r, seed), base = H + 1;
    const green = valueNoise(x * 0.03, r, seed + 2) + 0.3 * (hash2(x, r + 3, seed) - 0.5) > 0.55;  // a ragged change of grass, never a straight cut
    blade(x, base, base - top, green ? GREEN : GRASS, r === 0 ? 1 : 0, 0.08 + 0.1 * hash2(x, r + 7, seed), 0.24 - 0.004 * r, false);
  }
  // tall blades and stalks above it
  for (let x = -8; x < W + 4; x++) {
    if (hash2(x, 0, seed) > 0.55) continue;
    const base = Math.round(edge(x)) + 8, tall = 9 + 22 * Math.pow(hash2(x, 1, seed), 1.5) + (x < 100 || x > 460 ? 10 * hash2(x, 9, seed) : 0);
    const green = valueNoise(x * 0.03, 0, seed + 2) + 0.3 * (hash2(x, 13, seed) - 0.5) > 0.55, ramp = green ? GREEN : GRASS;
    const bend = 0.1 + 0.3 * hash2(x, 2, seed);
    blade(x, base, Math.round(tall), ramp, green ? 1 : 2, bend, 0.236 - 0.002 * (x & 3), hash2(x, 3, seed) < 0.35);
    // a seed head or a flower on some stalks
    if (tall > 14 && hash2(x, 4, seed) < 0.22) {
      const hx = Math.round(x + bend * tall), hy = base - Math.round(tall);
      const f = hash2(x, 5, seed) < 0.25 ? FLOWER.scab : hash2(x, 5, seed) < 0.4 ? FLOWER.poppy : null;
      L.brush({ z: 0.232, occ: 0, mat: { transl: 0.45 } });
      for (let k = 0; k < (f ? 2 : 4); k++) for (let w = 0; w < 2; w++) {
        const c = f ? f[k === 0 ? 1 : 0] : rampAt(GRASS, 4 - w + (k === 0 ? 1 : 0));
        px(L, hx + w, hy - k, c, w === 0 ? -0.75 : 0.4, -0.4);
      }
    }
  }
  L.brush({ mat: null });
}

/** the projected ground shadow: every caster px, at its height above its foot, thrown along the sun across the ground
 *  (toward the viewer a little: the sun is a little behind), into the ground's KEY SHADE byte. A light operator of its
 *  own (primitives.md §11): it reads only the casters' silhouettes and the sun's direction. */
function castOnGround(/** @type {any} */ L) {
  const KX = 1.5, KY = 0.42, MAXH = 125, ZB = Math.round(0.585 * 255);
  const ids = Object.keys(CASTER_FOOT).map(Number);
  let n = 0;
  for (let gy = 140; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
    const i = (gy * W + gx) * 4;
    if (L.aux[i] === 0 || L.aux[i] < ZB) continue;  // ground px only (behind the play plane)
    let hit = 0;
    for (const id of ids) {
      const fy = CASTER_FOOT[id];
      const h0 = (gy - 0.5 - fy) / KY, h1 = (gy + 0.5 - fy) / KY;
      if (h1 < 0 || h0 > MAXH) continue;
      for (let h = Math.max(0, Math.floor(h0)); h <= Math.min(MAXH, Math.ceil(h1)); h++) {
        const sx = Math.round(gx - h * KX), sy = Math.round(fy - h);
        if (sx < 0 || sx >= W || sy < 0 || sy >= H) continue;
        if (CASTER[sy * W + sx] === id) { hit = 2; break; }
      }
      if (hit === 2) break;
    }
    if (hit) { L.albedo[i + 3] = hit === 2 ? 255 : 150; n++; }
  }
  return n;
}

// ---------------------------------------------------------------- the bake
const STAGES = [
  { name: 'sky', paint(/** @type {any} */ ctx) { paintSky(ctx.layers.sky); } },
  { name: 'ridge', paint(/** @type {any} */ ctx) {
    paintFar(ctx.layers.ridge, { ramp: RIDGE, body: 2, z: 0.94, seed: SEED + 100, reach: S.px(80),
      lobes: [{ base: 0.355, amp: 0.05, freq: 0.006, seed: SEED + 101 }, { base: 0.405, amp: 0.04, freq: 0.01, seed: SEED + 102 }],
      copses: [{ x0: 130, x1: 250, r: [1.5, 3], lobe: 0 }, { x0: 380, x1: 460, r: [1.5, 2.5], lobe: 1 }, { x0: 520, x1: 560, r: [1.5, 3], lobe: 0 }] });
  } },
  { name: 'downs', paint(/** @type {any} */ ctx) {
    paintFar(ctx.layers.downs, { ramp: DOWNS, body: 2, z: 0.808, seed: SEED + 200, reach: S.px(70), fields: 7,
      lobes: [{ base: 0.465, amp: 0.05, freq: 0.007, seed: SEED + 201 }, { base: 0.515, amp: 0.04, freq: 0.01, seed: SEED + 202 }, { base: 0.55, amp: 0.03, freq: 0.014, seed: SEED + 203 }],
      copses: [{ x0: 10, x1: 100, r: [2, 4], lobe: 0 }, { x0: 430, x1: 530, r: [2, 4], lobe: 1 }, { x0: 230, x1: 270, r: [2, 3.5], lobe: 2 }] });
  } },
  { name: 'hills', paint(/** @type {any} */ ctx) {
    paintFar(ctx.layers.hills, { ramp: HILLS, body: 3, z: 0.676, seed: SEED + 300, reach: S.px(60), fields: 9,
      lobes: [{ base: 0.585, amp: 0.045, freq: 0.007, seed: SEED + 301 }, { base: 0.63, amp: 0.035, freq: 0.011, seed: SEED + 302 }],
      copses: [{ x0: 170, x1: 290, r: [3, 5.5], lobe: 0 }, { x0: 480, x1: 560, r: [3, 6], lobe: 0 }, { x0: 0, x1: 40, r: [3, 5], lobe: 1 }] });
  } },
  { name: 'meadow', paint(/** @type {any} */ ctx) { paintMeadow(ctx.layers.surface); } },
  { name: 'things', paint(/** @type {any} */ ctx) {
    const L = ctx.layers.surface;
    paintTree(L); markCasters(L, 1, TREE.foot, 40, 50, 180, TREE.foot + 2);
    paintMill(L); markCasters(L, 2, MILL.foot, 280, 60, 370, MILL.foot + 2);
    paintCottage(L); markCasters(L, 3, COT.foot, 440, 130, 530, COT.foot + 2);
    paintFence(L); markCasters(L, 4, FENCE.foot, 0, 180, 260, FENCE.foot + 2);
    // the sails' shadow is thrown from their pose at t = 0 (the four arms), like the body's
    const sails = SAILS.art, C = SAILS.pivot[0];
    for (let y = 0; y < sails.h; y++) for (let x = 0; x < sails.w; x++) if (sails.aux[(y * sails.w + x) * 4] !== 0) {
      const X = MILL.hubX - C + x, Y = MILL.hubY - C + y;
      if (X >= 0 && X < W && Y >= 0 && Y < H && CASTER[Y * W + X] === 0) CASTER[Y * W + X] = 2;
    }
    bakeOcclusion(L, { reach: S.px(3) });
    SHADOW_PX = castOnGround(L);
  } },
  { name: 'fore', paint(/** @type {any} */ ctx) { paintFore(ctx.layers.fore); } },
];
const SAILS = paintSails();
let SHADOW_PX = 0;

// ---------------------------------------------------------------- motion
const SAIL_STEPS = 40, SAIL_HOLD = (T * 60) / SAIL_STEPS;  // 12 ticks: 5 frames at 25 fps, 6 at 30, 12 at 60
const BIRDS = [  // closed loops high over the hills: centre, radii, laps per loop, flaps per loop, phase
  { cx: 214, cy: 40, rx: 34, ry: 9, laps: 1, flaps: 12, ph: 0.0 },
  { cx: 236, cy: 46, rx: 26, ry: 7, laps: 1, flaps: 14, ph: 0.35 },
  { cx: 452, cy: 30, rx: 22, ry: 6, laps: 1, flaps: 10, ph: 0.6 },
];
const WASH = [  // items on the line: x along it, w, h, ramp, waves per loop
  { x: 406, w: 11, h: 13, ramp: LINEN, n: 3 },
  { x: 419, w: 8, h: 9, ramp: BLUE, n: 4 },
  { x: 429, w: 12, h: 10, ramp: LINEN, n: 3 },
  { x: 443, w: 6, h: 7, ramp: RED, n: 5 },
];
/** thin cloth with the sun behind it: light comes through (transl) */
const S_CLOTH = makeStyle({ z: standZ(LINE.foot) - 0.03, occ: 0, emis: 56, emisGI: 0, outline: null, shade: 'flat', mat: { transl: 0.6 } });  // emis: the low sun through the weave
const lineY = (/** @type {number} */ x) => { const t = (x - LINE.x0) / (LINE.x1 - LINE.x0); return LINE.y0 + (LINE.y1 - LINE.y0) * t + LINE.sag * 4 * t * (1 - t); };

/** does a rect of the play layer hold px of a standing thing (nearer than the ground)? @param {any} pb */
function holdsThings(pb, x0, y0, w, h) {
  const zg = Math.round(0.58 * 255);
  for (let y = Math.max(0, y0 - 3); y < Math.min(H, y0 + h); y++) for (let x = Math.max(0, x0 - 3); x < Math.min(W, x0 + w + 3); x++) {
    const z = pb.aux[(y * W + x) * 4]; if (z !== 0 && z < zg) return true;
  }
  return false;
}
/** @param {any} baked @param {any} events */
function createMovers(baked, events) {
  const wind = createWind({ x: S.len(10), gust: S.len(16), seed: SEED, loop: T, speed: 0.55, scale: -S.px(150) });  // − scale: gusts run left → right
  const life = createLife({ wind, events, view: [W, H], seed: SEED, loop: T, layers: B.stack });
  const air = life.add(createField('wind', { amp: S.len(3) }));
  const surf = baked.buffers.surface, fore = baked.buffers.fore;
  const sails = life.add(createPart({ layer: surf, name: 'surface', art: SAILS.art, x: MILL.hubX, y: MILL.hubY, pivot: SAILS.pivot, angles: SAIL_STEPS }));
  // the crown stirs: two warps (left and right halves) pinned at the trunk
  life.add(createWarp({ layer: surf, name: 'surface', x: 44, y: 52, w: 64, h: 86, field: air, pin: 'bottom', amp: S.px(1.8), z: [0.3, 0.5] }));
  life.add(createWarp({ layer: surf, name: 'surface', x: 108, y: 52, w: 66, h: 86, field: air, pin: 'bottom', amp: S.px(1.8), z: [0.3, 0.5] }));
  // the near meadow's grass, in tiles so a gust is seen to run across it
  for (const [y, h, amp] of [[150, 14, 1.2], [164, 12, 1.4], [176, 12, 1.8], [188, 12, 2.2], [200, 14, 2.6]]) for (let x = 0; x < W; x += 24) {
    if (y + h < gyAt(x) && y + h < gyAt(x + 23)) continue;  // above the meadow here
    if (holdsThings(surf, x, y, 24, h)) continue;  // a standing thing in the tile: the warp's heal would smear it
    life.add(createWarp({ layer: surf, name: 'surface', x, y, w: 24, h, field: air, pin: 'bottom', amp: S.px(amp), z: [0.58, 0.62] }));
  }
  // the fore grass: tall blades lean as the gust passes
  for (let x = 0; x < W; x += 20) life.add(createWarp({ layer: fore, name: 'fore', x, y: 164, w: 20, h: 62, field: air, pin: 'bottom', amp: S.px(5) }));  // pinned above the base mass: the rows under y 226 never move, so tile edges cannot shear them
  // a thread of smoke from the cottage chimney, laid over to the right by the same wind
  life.add(createPuffs({ x: 503, y: 139, preset: 'smoke', colors: [LINEN[2], LINEN[1], LINEN[0]], dir: -80, len: 34, sizes: [1, 2, 3],
    lean: 30, wobble: 1, light: -1, z: standZ(COT.foot) - 0.04, seed: SEED + 61 }));
  const cloths = WASH.map((it) => ({ ...it, C: createWaveCloth({ cols: Math.max(3, it.w >> 1), rows: Math.max(3, it.h >> 1), w: it.w, h: it.h, pin: 'top' }) }));
  return { life, air, sails, cloths, todo: /** @type {string[]} */ ([]) };
}

const OUT = new Float32Array(2);
/** wisps of long thin cloud, lit from below: each forms, drifts right and thins away within one loop (staggered, so
 *  the sky always holds the same number; the reset falls where a wisp has no length) */
const WISPS = [
  { x: 30, y: 36, len: 130, rows: 5, ph: 0.0 }, { x: 190, y: 22, len: 170, rows: 4, ph: 0.3 }, { x: 350, y: 50, len: 140, rows: 5, ph: 0.62 },
  { x: 420, y: 14, len: 120, rows: 3, ph: 0.12 }, { x: 120, y: 62, len: 100, rows: 3, ph: 0.8 }, { x: 470, y: 72, len: 70, rows: 3, ph: 0.45 },
  { x: 260, y: 78, len: 60, rows: 2, ph: 0.95 },
];
/** @param {any} fx @param {number} t */
function drawWisps(fx, t) {
  fx.style({ blend: 'alpha', lit: false, z: 0.99, on: null, gain: 1 });
  for (const w of WISPS) {
    const p = (t / T + w.ph) % 1, grow = Math.sin(Math.PI * p);  // 0 → 1 → 0 over the loop
    const len = Math.round(w.len * Math.pow(grow, 0.5)), x0 = Math.round(w.x + 24 * p);
    if (len < 8) continue;
    const rows = w.rows + 1;
    for (let r = 0; r < rows; r++) {
      // a lens: the belly row longest, the top rows shorter and set back toward the trailing (left) end
      const k = r / (rows - 1), body = 1 - Math.pow(Math.abs(k - 0.62) / 0.75, 2);
      const rl = Math.round(len * Math.max(0.12, body) * (0.9 + 0.1 * Math.sin(r * 2.3 + w.x)));
      const rx = x0 + Math.round((len - rl) * (0.62 - 0.25 * k));
      const c = r === rows - 1 ? CLOUD[3] : r === rows - 2 ? CLOUD[4] : r === rows - 3 ? CLOUD[2] : CLOUD[1];
      if (rl > 2) fx.rect(rx, w.y + r, rl, 1, c, 1);
      if (r === rows - 2 && rl > 12) fx.rect(rx + Math.round(rl * 0.3), w.y + r, Math.round(rl * 0.4), 1, CLOUD[5], 1);  // the hottest lit belly
    }
  }
}
/** cloud shadow on the far planes: the key taken off where a cloud passes, drawn ONLY on that plane's depth band
 *  (fx `on`: framework's ground-shadow use). Each shadow drifts right with the wind and comes and goes within the loop
 *  in three flat levels, staggered, so the planes always hold about the same shade. */
const CSHADOW = [
  { on: [0.64, 0.7], x: 40, y: 150, rx: 46, ry: 6, d: 40, ph: 0.0 }, { on: [0.64, 0.7], x: 300, y: 146, rx: 60, ry: 7, d: 40, ph: 0.5 },
  { on: [0.78, 0.84], x: 150, y: 124, rx: 40, ry: 5, d: 28, ph: 0.25 }, { on: [0.78, 0.84], x: 420, y: 122, rx: 50, ry: 5, d: 28, ph: 0.75 },
  { on: [0.9, 0.96], x: 260, y: 98, rx: 44, ry: 4, d: 20, ph: 0.6 }, { on: [0.9, 0.96], x: 480, y: 96, rx: 36, ry: 4, d: 20, ph: 0.1 },
];
/** @param {any} fx @param {number} t */
function drawCloudShadows(fx, t) {
  for (const c of CSHADOW) {
    const p = (t / T + c.ph) % 1, lv = Math.round(3 * Math.sin(Math.PI * p)) / 3;
    if (lv <= 0) continue;
    fx.style({ blend: 'alpha', lit: false, z: 0, on: c.on });
    fx.veilStyle({ levels: 2, cell: [36, 8], grain: 0.5, edge: 0.45, dither: 0, seed: c.x });
    const x = Math.round(c.x + c.d * p);
    fx.veil(x, c.y, c.rx, c.ry * 2, 0x2c2c4a, 0.2 * lv, -Math.round(c.d * p), 0);
  }
}
/** the gust seen on the meadow: where the wind field pushes hardest the grass lays over and turns its pale, sunlit
 *  undersides up — a warm sheen in two flat levels, drawn only on the meadow's own depth band, carried by the same
 *  field that bends the tufts, so it rolls across the field left to right with the gust */
const GUST_ROWS = [164, 178, 192, 206, 220], GUST_P = new Float32Array(Math.ceil((W + 48) / 4) + 1);
/** @param {any} fx */
function drawGustSheen(fx) {
  fx.style({ blend: 'add', lit: false, z: 0, on: [0.585, 0.615] });
  fx.veilStyle({ levels: 2, cell: [20, 6], grain: 0.6, edge: 0.5, dither: 0, seed: 77 });
  for (const y of GUST_ROWS) {
    let n = 0, sum = 0, max = -1e9;
    for (let x = -24; x <= W + 24; x += 4, n++) { M.air.at(x, y, OUT); GUST_P[n] = OUT[0]; sum += OUT[0]; if (OUT[0] > max) max = OUT[0]; }
    const mean = sum / n, thr = mean + 0.5 * (max - mean);
    let x0 = -1;
    for (let k = 0; k <= n; k++) {
      const x = -24 + 4 * k, on = k < n && GUST_P[k] > thr;
      if (on && x0 < 0) x0 = x;
      else if (!on && x0 >= 0) {
        const len = x - x0;
        if (len >= 12) fx.veil(Math.round((x0 + x) / 2), y, Math.round(len / 2) + 4, 8, 0xffd890, 0.13, 0, 0);
        x0 = -1;
      }
    }
  }
}
/** birds wheel in loose loops, wings in three poses, beat by beat */
const POSE = [  // wings up, level, down: 7 px span, a 2 px body
  [[-3, -2], [-2, -2], [-1, -1], [0, 0], [1, -1], [2, -2], [3, -2]],
  [[-3, -1], [-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1], [3, -1]],
  [[-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 1]]];
let LAST_T = 0;
/** where a bird is at t: a closed loop, whole laps per loop @param {any} b @param {number} t */
function birdAt(b, t) {
  const a = 2 * Math.PI * (cycle(t, T, b.laps) + b.ph);
  return [Math.round(b.cx + b.rx * Math.cos(a)), Math.round(b.cy + b.ry * Math.sin(a))];
}
/** @param {any} fx @param {number} t */
function drawBirds(fx, t) {
  LAST_T = t;
  fx.style({ blend: 'alpha', lit: false, z: 0.985, on: null, gain: 1 });
  for (const b of BIRDS) {
    const [x, y] = birdAt(b, t);
    const beat = Math.floor(cycle(t, T, b.flaps) * 4), pose = POSE[[0, 1, 2, 1][beat]];
    // a wing is 2 px deep: the leading edge dark, the trailing edge a step lighter (the low sun through the feathers)
    for (const [dx, dy] of pose) { fx.rect(x + dx, y + dy, 1, 1, BIRD[0], 1); if (dx) fx.rect(x + dx, y + dy + 1, 1, 1, BIRD[1], 1); }
    fx.rect(x, y + 1, 1, 1, BIRD[0], 1);
  }
}

/** @type {ReturnType<typeof createMovers>} */ let M;
/** @param {any} app */
const scene = (app) => {
  let tick = 0;
  const step = (/** @type {number} */ dt) => {
    if (dt > 0) tick++;
    M.sails.turnTo(-(Math.floor(tick / SAIL_HOLD) % SAIL_STEPS) * (360 / SAIL_STEPS));  // anticlockwise, held steps
    M.life.update(dt, scene.camera);
  };
  const scene = {
    camera: { x: 0, y: 0 },
    enter() {
      const baked = bakeScene({ layers: B.stack.layers, stages: STAGES, view: [W, H], size: [W, H], seed: SEED });
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('scene');
      app.setLayers(baked);
      M = createMovers(baked, app.events);
      step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { M.life.reset(); tick = 0; for (let i = 0, n = Math.round(t / STEP) % Math.round(T * 60); i < n; i++) step(STEP); step(0); },
    /** @param {any} r */
    render(r) {
      const t = r.time;
      drawWisps(r.fx, t);
      drawCloudShadows(r.fx, t);
      drawGustSheen(r.fx);
      drawBirds(r.fx, t);
      M.life.draw(r.batch, 0, r.camera);
      // the washing: each item's swing and fold depth read the wind at its own place
      r.batch.style(S_CLOTH);
      for (const it of M.cloths) {
        M.air.at(it.x, lineY(it.x), OUT);
        const push = Math.max(0, OUT[0]);
        waveClothAt(it.C, cycle(t, T, it.n), { amp: 0.14 * it.w * (0.6 + 0.25 * push), waves: 1.1, swing: 1 + 0.9 * push, swingPhase: (cycle(t, T, 2) + 1 - (it.x - LINE.x0) / 160) % 1, belly: 0.5 });  // the swing runs down the line, downwind items a beat later
        waveClothDraw(r.batch, it.C, it.x, Math.round(lineY(it.x)), it.ramp, { light: [-0.9, -0.4] });
      }
      // the line itself
      M.life.draw(r.batch, 1);
      M.life.drawFx(r.fx);
      M.life.lights(r);
    },
    inspect: () => ({ shadowPx: SHADOW_PX, warnings: [...B.warnings, ...M.life.warnings], palette: BUDGET.count, lamps: 0, motion: 5, todo: M.todo, regions: B.regions.length, loop: T, life: { ...M.life.stats } }),
    boxes: () => [
      { name: 'sails', x: MILL.hubX - MILL.r, y: MILL.hubY - MILL.r, w: MILL.r * 2, h: MILL.r * 2 },
      { name: 'washing', x: LINE.x0 + 3, y: LINE.y0 + 1, w: LINE.x1 - LINE.x0 - 4, h: 12 },  // the cloths, line to hem
      ...BIRDS.map((b, i) => { const [x, y] = birdAt(b, (tick * STEP) % T); return { name: `bird${i + 1}`, x: x - 4, y: y - 4, w: 9, h: 8 }; }),
    ],
  };
  return scene;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: SEED, rendererOptions: { depth: B.stack.depth }, scenes: { main: scene }, initial: 'main' });
const pxg = /** @type {any} */ (globalThis).__px;
if (pxg) { pxg.life = () => (M ? M.life.stats : null); pxg.lights = () => []; }
app.start();
