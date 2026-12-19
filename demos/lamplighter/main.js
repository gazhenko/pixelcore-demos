// @ts-check
// The Lamplighter — a small side-scrolling platformer about light. A hooded lamplighter carries a flame on a pole
// through a flooded undercroft and lights seven iron lamps; when all burn, the great door opens.
//
// ONE plan (plan.json, made from level.js by tools/brief.mjs) gives the stack of planes, the key, the haze, the
// lamps' places and the collision grid; every plane is painted by the stages below from shape × form × material.
//   ?demo=1   the autopilot plays the level start to door and loops (the showcase embed)
//   ?x=1200&lit=3   start at x with the first n lamps already lit (stills, look rounds)
import plan from './plan.json' with { type: 'json' };
import { SCENE, WATER_Y, START_X, SLABS, RAISED, LAMPS, PIERS, DOOR, GOAL_X } from './level.js';
import {
  createApp, STEP, setFrame, withUrlEnv, bakeScene, blockoutScene, planGrid, Z,
  rampFrom, buildPalette, registerPalette, hexToLinear, litRamp, paletteBudget, makeStyle,
  shapeMask, shapeFn, shapeRect, formRelief, formPlane, formRound, formFlat, formRidged, patternOf, patternSum, paintSurface,
  createTilemap, createMoverWorld, createPlatformer, createPilot, createVirtualInput, createCamera, createHero,
  createWind, createLife, createLamp, createCollider, createWaterSurface, createReflection, bakeOcclusion, createCritters, createRowDrift, createHanger,
  createUiTheme, uiText, frameHash, PAT,
} from './engine/pixelcore.js';

const [W, H] = plan.size, S = setFrame(W, H);
const [SW, SH] = SCENE;
const PR = plan.palette.ramps;

// ---- 1. Ramps, dark → light ------------------------------------------------------------------------------------
// cold blue-grey stone of the play plane (10 steps: the lamps model it), iron, wood, black water, the hero
const STONE = rampFrom([0x0a0e14, 0x161d27, 0x242d39, 0x35404c, 0x4a5662, 0x63707b, 0x828e97, 0xa4adb3], 10);
const SB = 4;                                                       // the stone's body step
const IRON = rampFrom([0x0c0b0b, 0x1e1b19, 0x3a332d, 0x5c5046, 0x857360], 5);
const WOOD = rampFrom([0x1a0f09, 0x33200f, 0x523419, 0x734c27, 0x96683a], 6);
const WATER = [0x04070b, 0x080d13, 0x0d141c, 0x152029, 0x22303b];
const CLOAK = rampFrom([0x160a0c, 0x2e1416, 0x4c2320, 0x6c362a, 0x8f4e37, 0xb06a45], 6);
const HOOD = rampFrom([0x10070a, 0x241012, 0x3c1c1b, 0x5a2c24], 4);
const SKIN = rampFrom([0x3a2418, 0x7a4c36, 0xc08a68, 0xe8c09c, 0xfde8cc], 6);
const LEGS = rampFrom([0x1a120e, 0x3a2a20, 0x5c4432, 0x7a5c42], 4);   // leather boots and breeches: warm, a step off the cold stone
const FLAME = [0x9a3a10, 0xe0782a, 0xffb45a, 0xffe2a0, 0xfff6dc];
const DOORGLOW = [0x7a3a14, 0xc8702c, 0xf0a850, 0xffd88e, 0xfff0c8];
const LAMP_HEX = 0xffb46a, FLAME_HEX = 0xffc27a;
// the haze at the back of the vault: lighter than every plane in front of it, lightest low over the water
const SKY = rampFrom([0x1c2632, 0x2a3644, 0x384656, 0x46566a, 0x56687e], 7);
const INK = 0x07090c;

// ---- 2. The plan: its stack, key, haze, lamps, collision -------------------------------------------------------
const B = blockoutScene(plan, { view: [W, H], figures: false });
const GRID = planGrid(plan, [W, H], { slopes: true });
const LIT_CLAMP = 0.72;
const ENV = withUrlEnv(B.stack.apply({ ...B.env, sun: { ...B.env.sun, face: 0.35, intensity: 0.5 }, palette: 'game', areas: [], litClamp: LIT_CLAMP,
  bloom: { halo: 0 }, lights: { dither: 0.02 }, gi: { ...(/** @type {any} */ (B.env).gi ?? {}), sky: [0, 0, 0] } }));

// the colours light makes: stone under a lamp pool (over the fill, and where the cold key lands too), under the hero's
// flame, the cloak in a pool; the plan's own colours (every plane's material lit and fogged) come with B.colors
const near = ENV.ambient.near, sunC = ENV.sun.color, si = ENV.sun.intensity;
const LAMP_I = 1.5, LAMP_R = 124;
const lampCore = hexToLinear(LAMP_HEX).map((c) => c * LAMP_I * 3), flameCore = hexToLinear(FLAME_HEX).map((c) => c * 1.0 * 3);
const keyed = (/** @type {number} */ s) => near.map((f, i) => f + sunC[i] * si * s);
const sl = (/** @type {number[]} */ r, /** @type {number} */ b, n = 2) => r.slice(Math.max(0, b - n), b + n + 1);
const lo = { from: 0, to: 1, litClamp: LIT_CLAMP };
const RAMPS = [STONE, IRON, WOOD, WATER, CLOAK, HOOD, SKIN, LEGS, FLAME, DOORGLOW, SKY,
  litRamp(sl(STONE, SB, 3), lampCore, { ...lo, steps: 9, fill: near }),
  litRamp(sl(STONE, SB, 3), lampCore, { ...lo, steps: 9, fill: keyed(0.9) }),
  litRamp(sl(STONE, SB, 2), flameCore, { ...lo, steps: 7, fill: near }),
  litRamp(sl(IRON, 2, 2), lampCore, { ...lo, steps: 5, fill: near }),
  litRamp(sl(CLOAK, 2, 2), flameCore, { ...lo, steps: 6, fill: near }),
  litRamp(sl(WOOD, 2, 2), lampCore, { ...lo, steps: 5, fill: near }),
  litRamp(PR.r4, lampCore.map((c) => c * 0.45), { ...lo, steps: 6, fill: ENV.ambient.far ?? near, fog: ENV.fog?.near ?? undefined, fogAmount: 0.22 }),
];
const SPEC = { colors: [...B.colors, INK], ramps: RAMPS };
const BUDGET = paletteBudget(SPEC);
const PALETTE = buildPalette(SPEC);
registerPalette('game', PALETTE);

// ---- 3. Painters ------------------------------------------------------------------------------------------------
/** a seeded value 0..1 per integer pair */
const hash = (/** @type {number} */ a, /** @type {number} */ b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** inside a round-headed arch opening: centre x, springing y, half width, foot y */
const inArch = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ cx, /** @type {number} */ sy, /** @type {number} */ hw, /** @type {number} */ foot) => {
  const dx = x + 0.5 - cx; if (dx < -hw || dx > hw || y > foot) return false;
  return y >= sy || (y + 0.5 - sy) ** 2 + dx * dx <= hw * hw;
};
/** voussoirs: radial joints round (cx, sy) every `deg`, a step per block */
const voussoir = (/** @type {number} */ cx, /** @type {number} */ sy, /** @type {number} */ deg, /** @type {number} */ seed) => (/** @type {any} */ F) => {
  const a = Math.atan2(sy - F.v - 0.5, F.u + 0.5 - cx) * 180 / Math.PI, k = Math.floor(a / deg), f = a / deg - k;
  if (f < 0.12) { PAT.dz = 2; return -1; }
  return hash(k, seed) < 0.3 ? -1 : hash(k, seed + 7) > 0.85 ? 1 : 0;
};
const shapeHasPx = (/** @type {any} */ sh, /** @type {number} */ x, /** @type {number} */ y) => { const i = x - sh.x, j = y - sh.y; return i >= 0 && j >= 0 && i < sh.w && j < sh.h && sh.m[j * sh.w + i] > 0; };
const RELIEF = (/** @type {any} */ shape, /** @type {number} */ seed, round = 4) => formRelief({ shape, round, bumps: [[0.06, 3], [0.18, 1.2]], seed });

/** An arcade on a layer: piers, round-headed openings (left empty: the plane behind shows), voussoir rings. */
function arcade(/** @type {any} */ P, /** @type {any} */ o) {
  const { ramp, body, z, seed, bayW, open, spring, top, foot, cell, ring, detail } = o;
  const bays = [];
  for (let x = o.x0 ?? 0, i = 0; x < P.w + bayW; i++) {
    const w = bayW + Math.round((hash(i, seed) - 0.5) * bayW * 0.18), hw = Math.round(open * w / 2 + (hash(i, seed + 3) - 0.5) * 4);
    bays.push({ cx: x + w / 2, hw, sy: spring + Math.round((hash(i, seed + 5) - 0.5) * 6), i });
    x += w;
  }
  const holeAt = (/** @type {number} */ x, /** @type {number} */ y) => bays.some((b) => inArch(x, y, b.cx, b.sy, b.hw, foot));
  const wall = shapeFn(0, top, P.w, foot - top, (x, y) => (holeAt(x, y) ? 0 : 1));
  const pat = cell ? patternSum(patternOf('courses', { cell, seed: seed + 1, jitter: 0.3 }), patternOf('grain', { seed: seed + 2, align: 'rows' })) : null;
  paintSurface(P, wall, RELIEF(wall, seed, 3), { ramp, body, pattern: pat, wear: 0.25, detail, seed, occ: 0 }, { z });
  if (ring) for (const b of bays) {          // a ring of voussoirs round each opening, a little nearer
    const R = b.hw + ring, ringS = shapeFn(Math.floor(b.cx - R - 1), Math.floor(b.sy - R - 1), Math.ceil(2 * R + 3), Math.ceil(R + 2), (x, y) => {
      const dx = x + 0.5 - b.cx, dy = y + 0.5 - b.sy, d = Math.hypot(dx, dy);
      return y < b.sy && d <= R && d > b.hw ? 1 : 0;
    });
    paintSurface(P, ringS, RELIEF(ringS, seed + b.i, 2), { ramp, body: body + 1, pattern: voussoir(b.cx, b.sy, 15 + hash(b.i, seed) * 6, seed + b.i), detail, seed }, { z: z - 0.006, ztest: false });
  }
  return bays;
}

/** Each pier between two openings as a round column the cold key models; the haze flattens light far back, so the
 *  column is also told in albedo: a pale lit flank, a dark shade flank. */
function columns(/** @type {any} */ P, /** @type {any[]} */ bays, /** @type {number[]} */ ramp, /** @type {number} */ z, /** @type {any} */ pattern = null) {
  for (let i = 0; i + 1 < bays.length; i++) {
    const a = bays[i], b = bays[i + 1], x0 = Math.ceil(a.cx + a.hw) + 1, x1 = Math.floor(b.cx - b.hw) - 1, top = Math.min(a.sy, b.sy) - 6;
    if (x1 - x0 < 4) continue;
    const w = x1 - x0, lit = Math.max(2, Math.round(w * 0.3)), sh = Math.max(2, Math.round(w * 0.25));
    const box = [x0, top, w, WATER_Y - top], cyl = () => formRound({ of: 'cylinder', box, bands: 4 });
    paintSurface(P, shapeRect(x0, top, w, WATER_Y - top), cyl(), { ramp, body: 2, pattern, detail: 0.6, occ: 0 }, { z, ztest: false });
    paintSurface(P, shapeRect(x0, top, lit, WATER_Y - top), cyl(), { ramp, body: 4, pattern, detail: 0.6, occ: 0 }, { z, ztest: false });
    paintSurface(P, shapeRect(x1 - sh, top, sh, WATER_Y - top), cyl(), { ramp, body: 0, pattern, detail: 0.6, occ: 0 }, { z, ztest: false });
  }
}

/** @type {import('./engine/world/bake.js').StageDef} */
const skyStage = { name: 'sky', paint(ctx) {
  const P = ctx.layers.sky, r = SKY;
  // the cold haze at the back of the vault: bands that lighten toward the water, broken in 2 px steps
  const bands = [[0, 0], [34, 1], [68, 2], [102, 3], [136, 4], [170, 5], [204, 6]];
  for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x += 2) {
    let k = 0; for (let i = 0; i < bands.length; i++) if (y >= bands[i][0] + Math.round(4 * Math.sin(x * 0.017 + i * 1.7) + 2 * Math.sin(x * 0.051 + i))) k = bands[i][1];
    P.brush({ z: 1, occ: 0 }).rect(x, y, 2, 1, r[k]);
  }
  // streaks of colder, paler haze in the drifting rows: long thin dashes a tone off their band, so the drift reads
  for (let y = 44; y < P.h - 30; y += 3) for (let x = 0; x < P.w; x += 4) {
    const h = hash(x >> 2, y * 7 + 3);
    if (h > 0.035) continue;
    const len = 8 + Math.round(hash(x, y) * 26), dy = (hash(y, x) * 2) | 0;
    let k = 0; for (let i = 0; i < bands.length; i++) if (y + dy >= bands[i][0] + Math.round(4 * Math.sin(x * 0.017 + i * 1.7) + 2 * Math.sin(x * 0.051 + i))) k = bands[i][1];
    P.brush({ z: 1, occ: 0 }).rect(x, y + dy, len, 1, r[Math.min(r.length - 1, k + 1)]);
  }
} };

/** @type {import('./engine/world/bake.js').StageDef} */
const farStage = { name: 'far', paint(ctx) {
  const P = ctx.layers.bg3;
  const bays = arcade(P, { ramp: PR.r2, body: 2, z: 0.94, seed: 31, bayW: 40, open: 0.5, spring: 100, top: 0, foot: WATER_Y, cell: 16, ring: 3, detail: 0.9 });
  columns(P, bays, PR.r2, 0.935);
} };

/** @type {import('./engine/world/bake.js').StageDef} */
const midStage = { name: 'mid', paint(ctx) {
  const P = ctx.layers.bg2;
  const bays = arcade(P, { ramp: PR.r3, body: 1, z: 0.81, seed: 17, bayW: 84, open: 0.76, spring: 104, top: 0, foot: WATER_Y, cell: 8, ring: 5, detail: 0.6 });
  columns(P, bays, PR.r3, 0.805, patternOf('courses', { cell: 8, seed: 18, jitter: 0.3 }));
} };

/** @type {import('./engine/world/bake.js').StageDef} */
const backStage = { name: 'back', paint(ctx) {
  const P = ctx.layers.bg1;
  const bays = arcade(P, { ramp: PR.r4, body: 2, z: 0.676, seed: 5, bayW: 128, open: 0.72, spring: 120, top: 0, foot: WATER_Y, cell: 7, ring: 7, detail: 0.85 });
  // a string course under the vault: a lit moulding that runs the length of the wall
  const sc = shapeFn(0, 50, P.w, 6, (x, y) => { const k = Math.floor(x / 37), gone = hash(k, 77) < 0.22, sag = hash(k, 78) < 0.3 ? 1 : 0; return !gone && y >= 52 + sag && y < 56 + sag ? 1 : 0; });
  paintSurface(P, sc, formRidged(formFlat(), { along: 'v', period: 4, profile: 'round' }), { ramp: PR.r4, body: 3, occ: 0 }, { z: 0.67, ztest: false });
  // soot and damp on the courses high under the vault: a darker material with a ragged edge that follows the rows
  const soot = shapeFn(0, 0, P.w, 96, (x, y) => (y < 60 + Math.round(10 * Math.sin(x * 0.013) + 8 * hash(x >> 3, 21)) - ((y >> 3) & 1) * 2 && !bays.some((b) => inArch(x, y, b.cx, b.sy, b.hw + 7, WATER_Y)) ? 1 : 0));
  paintSurface(P, soot, RELIEF(soot, 51, 2), { ramp: PR.r4, body: 1, pattern: patternOf('courses', { cell: 7, seed: 6, jitter: 0.3 }), detail: 0.85, occ: 0 }, { z: 0.676, ztest: false });
  for (const b of bays) {
    const v = b.i % 6 === 4 ? 0 : b.i % 6 === 1 && b.i % 4 !== 1 ? 0.3 : 1;   // a bricked bay every sixth, a grille now and then
    if (v < 0.28) {            // bricked up long ago: smaller courses set back in the opening
      const fill = shapeFn(Math.floor(b.cx - b.hw), Math.floor(b.sy - b.hw), Math.ceil(2 * b.hw + 1), WATER_Y - Math.floor(b.sy - b.hw), (x, y) => (inArch(x, y, b.cx, b.sy, b.hw, WATER_Y) && y > b.sy - b.hw + 6 + ((x * 7) % 5) ? 1 : 0));
      paintSurface(P, fill, RELIEF(fill, 60 + b.i, 3), { ramp: PR.r4, body: 1, pattern: patternOf('courses', { cell: 5, seed: 61 + b.i, jitter: 0.4 }), wear: 0.3, detail: 0.85, occ: 0 }, { z: 0.69, ztest: false });
    } else if (v < 0.4) {      // an iron grille across the opening
      const gr = shapeFn(Math.floor(b.cx - b.hw), Math.floor(b.sy - b.hw), Math.ceil(2 * b.hw + 1), WATER_Y - Math.floor(b.sy - b.hw), (x, y) => {
        if (!inArch(x, y, b.cx, b.sy, b.hw, WATER_Y)) return 0;
        const k = ((x - Math.floor(b.cx)) % 9 + 9) % 9;
        return k < 2 || (y - b.sy + 200) % 34 < 2 ? 1 : 0;
      });
      paintSurface(P, gr, formRound({ of: 'cylinder', box: [Math.floor(b.cx - b.hw), b.sy - b.hw, 2 * b.hw, WATER_Y - b.sy + b.hw], bands: 3 }), { ramp: PR.r4, body: 0, occ: 0 }, { z: 0.672, ztest: false });
    }
  }
  // damp stains run down from the course: streaks follow the wall's rows down
  for (const b of bays) {
    const x0 = Math.round(b.cx + b.hw + 8 + hash(b.i, 3) * 10), len = 30 + ((hash(b.i, 4) * 50) | 0);
    paintSurface(P, shapeRect(x0, 57, 3, len), formFlat(), { ramp: PR.r4, body: 1, occ: 0 }, { z: 0.674, ztest: false });
  }
} };

/** The play plane: vault, near arcade, quays from the grid, the bridge arches, the water body, the door frame. */
/** @type {import('./engine/world/bake.js').StageDef} */
const playStage = { name: 'play', paint(ctx) {
  const P = ctx.layers.surface, s = /** @type {any} */ (ctx.surface), seed = ctx.seed;
  // the vault: a band of coursed stone with transverse ribs over each pier
  const vault = shapeFn(0, 0, SW, 30, (x, y) => (y < 22 + Math.round(3 * Math.sin(x * 0.012)) ? 1 : 0));
  paintSurface(P, vault, RELIEF(vault, seed + 2, 5), { ramp: STONE, body: SB - 2, pattern: patternOf('courses', { cell: 6, seed: seed + 3 }), wear: 0.3, occ: 0, seed }, { z: Z.WALL + 0.02 });
  // near-arcade piers (behind the hero): round shafts with a capital and a plinth
  PIERS.forEach((p, i) => {
    const x0 = Math.round(p.x - p.w / 2), foot = footAt(p.x);
    const shaft = shapeRect(x0, 22, p.w, foot - 22);
    paintSurface(P, shaft, formRound({ of: 'cylinder', box: [x0, 22, p.w, foot - 22], bands: 4, light: [-0.6, -0.8] }),
      { ramp: STONE, body: SB, pattern: patternOf('courses', { cell: 6, seed: seed + 10 + i, jitter: 0.25 }), wear: 0.3, occ: 0, seed: seed + i }, { z: Z.WALL });
    const cap = shapeRect(x0 - 3, 58, p.w + 6, 5);
    paintSurface(P, cap, formPlane({ pitch: -35 }), { ramp: STONE, body: SB + 1, occ: 0 }, { z: Z.WALL - 0.01, ztest: false });
    paintSurface(P, shapeRect(x0 - 3, 56, p.w + 6, 2), formPlane({ pitch: 60 }), { ramp: STONE, body: SB + 2, occ: 0 }, { z: Z.WALL - 0.012, ztest: false });
    if (foot < WATER_Y) paintSurface(P, shapeRect(x0 - 2, foot - 6, p.w + 4, 6), formRelief({ shape: shapeRect(x0 - 2, foot - 6, p.w + 4, 6), round: 2 }), { ramp: STONE, body: SB - 1, occ: 0 }, { z: Z.WALL - 0.01, ztest: false });
    // the arch rib to the next pier: a shallow segmental ring under the vault
    const q = PIERS[i + 1]; if (!q) return;
    const a = x0 + p.w, b = Math.round(q.x - q.w / 2), cx = (a + b) / 2, half = (b - a) / 2, rise = 34, R = (half * half + rise * rise) / (2 * rise), cy = 62 + R - rise;
    const rib = shapeFn(a - 2, 18, b - a + 4, 46, (x, y) => { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); return y <= 62 && d >= R - 0.5 && d <= R + 7 ? 1 : 0; });
    paintSurface(P, rib, RELIEF(rib, seed + 40 + i, 2), { ramp: STONE, body: SB, pattern: voussoir(cx, cy, 2.6, seed + i), occ: 0, seed }, { z: Z.WALL - 0.005, ztest: false });
  });
  // the quays and walks: the grid's solid tiles, less the arches cut under the raised walks
  // a shallow segmental arch under each raised walk: crown 18 px under the deck, rise 46 px
  const seg = RAISED.map(([a, b, t]) => { const hw = (b - a) / 2 - 18, rise = 46, R = (hw * hw + rise * rise) / (2 * rise); return { cx: (a + b) / 2, hw, crown: t + 18, R, cy: t + 18 + R }; });
  const bridge = (/** @type {number} */ x, /** @type {number} */ y) => seg.some((g) => Math.abs(x + 0.5 - g.cx) <= g.hw && y >= g.crown && (y >= g.cy - Math.sqrt(Math.max(0, g.R * g.R - g.hw * g.hw)) || Math.hypot(x + 0.5 - g.cx, y + 0.5 - g.cy) <= g.R));
  const drumAt = (/** @type {number} */ x, /** @type {number} */ y) => SLABS.some(([a, b, t]) => b - a <= 48 && t > 184 && x >= a && x < b && y >= t);
  const body = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && !bridge(x, y) && !drumAt(x, y) ? 1 : 0));
  const crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 && !drumAt(x, y) ? 1 : 0));
  paintSurface(P, body, formRelief({ surface: s, round: 4, bumps: [[0.05, 3], [0.16, 1.3]], seed }),
    { ramp: STONE, body: SB, pattern: patternSum(patternOf('courses', { cell: [20, 6], seed: seed + 1, jitter: 0.35 }), patternOf('grain', { seed: seed + 4, align: 'rows' })), wear: 0.35, occ: 255, seed: seed + 1 }, { z: Z.SURFACE });
  paintSurface(P, crust, formPlane({ pitch: 60 }), { ramp: STONE, body: SB + 1, occ: 255 }, { z: Z.SURFACE, ztest: false });
  // the stepping stones are broken column drums: round, coursed, a chipped crown
  for (const [a, b, t] of SLABS) if (b - a <= 48 && t > 184) {
    const w = b - a, drum = shapeFn(a, t, w, WATER_Y + 4 - t, (x, y) => { const e = Math.min(x - a, b - 1 - x); return y - t >= (e < 3 ? 3 - e : 0) + (hash(x >> 1, a) < 0.3 && y - t < 1 ? 1 : 0) ? 1 : 0; });
    paintSurface(P, drum, formRound({ of: 'cylinder', box: [a, t, w, WATER_Y + 4 - t], bands: 4, light: [-0.6, -0.8] }),
      { ramp: STONE, body: SB + 1, pattern: patternOf('courses', { cell: [w, 9], seed: seed + a, jitter: 0.2 }), wear: 0.4, occ: 0, seed: seed + a }, { z: Z.SURFACE, ztest: false });
    paintSurface(P, shapeFn(a, t, w, 3, (x, y) => (shapeHasPx(drum, x, y) && !shapeHasPx(drum, x, y - 2) ? 1 : 0)), formPlane({ pitch: 60 }), { ramp: STONE, body: SB + 2, occ: 0 }, { z: Z.SURFACE - 0.002, ztest: false });
  }
  // on the quay tops: fallen stones and iron-capped mooring bollards, so no top runs ruled for a quarter of the frame
  for (const [a, b, t] of SLABS) {
    if (b - a < 120) continue;
    for (let x = a + 26 + ((hash(a, 5) * 30) | 0), k = 0; x < b - 20; x += 46 + ((hash(x, 6) * 50) | 0), k++) {
      if (LAMPS.some((l) => Math.abs(l.x - x) < 14) || PIERS.some((p) => Math.abs(p.x - x) < p.w)) continue;
      const kind = hash(x, 7), w = kind < 0.6 ? 3 + ((hash(x, 8) * 4) | 0) : 4, h = kind < 0.6 ? 2 + ((hash(x, 9) * 2) | 0) : 6;
      const sh = kind < 0.6 ? shapeFn(x - 1, t - h, w + 2, h, (px, py) => (py >= t - h + (px === x - 1 || px === x + w ? 1 : 0) ? 1 : 0)) : shapeRect(x, t - h, w, h);
      paintSurface(P, sh, kind < 0.6 ? RELIEF(sh, x, 1) : formRound({ of: 'cylinder', box: [x, t - h, w, h], bands: 3 }),
        { ramp: kind < 0.6 ? STONE : IRON, body: kind < 0.6 ? SB : 2, occ: 0 }, { z: Z.PROP, ztest: false });
      if (kind >= 0.6) paintSurface(P, shapeRect(x - 1, t - h - 1, w + 2, 2), formPlane({ pitch: 50 }), { ramp: IRON, body: 3, occ: 0 }, { z: Z.PROP - 0.002, ztest: false });
    }
  }
  // voussoirs over the bridge arches
  for (const g of seg) {
    const spring = g.cy - Math.sqrt(g.R * g.R - g.hw * g.hw);
    const ring = shapeFn(Math.floor(g.cx - g.hw - 8), g.crown - 7, Math.ceil(2 * g.hw + 16), Math.ceil(spring - g.crown + 8), (x, y) => { const d = Math.hypot(x + 0.5 - g.cx, y + 0.5 - g.cy); return y < spring && d > g.R && d <= g.R + 6 ? 1 : 0; });
    paintSurface(P, ring, RELIEF(ring, seed + 60, 2), { ramp: STONE, body: SB + 1, pattern: voussoir(g.cx, g.cy, 1.6, seed + 61), occ: 255 }, { z: Z.SURFACE - 0.01, ztest: false });
  }
  // the water body: still and black, a mirror (the live surface draws its top rows and the reflection)
  const water = shapeRect(0, WATER_Y, SW, SH - WATER_Y);
  paintSurface(P, water, formRidged(formFlat(), { along: 'u', period: 4, profile: 'vee', tilt: 3, jitter: 0.3, seed: seed + 8 }), { ramp: WATER, body: 1, pattern: patternOf('streaks', { along: 'u', cell: 2, seed: seed + 9, amount: 0.25 }), occ: 0,
    light: { reflect: 0.7, receive: 0.55, gloss: 0.6 } }, { z: Z.SURFACE + 0.02, ztest: false });
  // the great door: a deep arched frame of big voussoirs in the end wall; the leaves are drawn per frame
  const { x: dx, y: dy, w: dw, h: dh } = DOOR, dcx = dx + dw / 2, dsy = dy + dw / 2;
  const endWall = shapeFn(dx - 22, 22, SW - dx + 22, 208 - 22, (x, y) => (inArch(x, y, dcx, dsy, dw / 2, 208) ? 0 : 1));
  paintSurface(P, endWall, RELIEF(endWall, seed + 70, 6), { ramp: STONE, body: SB - 1, pattern: patternOf('courses', { cell: [18, 7], seed: seed + 71 }), wear: 0.3, occ: 0 }, { z: Z.WALL - 0.02, ztest: false });
  const dring = shapeFn(dx - 10, dy - 10, dw + 20, dw / 2 + 12, (x, y) => { const d = Math.hypot(x + 0.5 - dcx, y + 0.5 - dsy); return y < dsy && d > dw / 2 && d <= dw / 2 + 8 ? 1 : 0; });
  paintSurface(P, dring, RELIEF(dring, seed + 72, 2), { ramp: STONE, body: SB + 1, pattern: voussoir(dcx, dsy, 12, seed + 73), occ: 0 }, { z: Z.WALL - 0.03, ztest: false });
  for (const side of [-1, 1]) {   // jambs
    const jx = side < 0 ? dx - 8 : dx + dw;
    const jamb = shapeRect(jx, dsy, 8, 208 - dsy);
    paintSurface(P, jamb, formRound({ of: 'cylinder', box: [jx, dsy, 8, 208 - dsy], bands: 3 }), { ramp: STONE, body: SB + 1, pattern: patternOf('courses', { cell: 8, seed: seed + 74 }), occ: 0 }, { z: Z.WALL - 0.03, ztest: false });
  }
  const dark = shapeFn(dx, dy, dw, dh, (x, y) => (inArch(x, y, dcx, dsy, dw / 2, 208) ? 1 : 0));
  paintSurface(P, dark, formFlat(), { ramp: STONE, body: 0, occ: 0 }, { z: Z.WALL, ztest: false });
  bakeOcclusion(P, { radius: 4, strength: 0.6 });
} };

/** The fore plane: the near edge of the vault and a few pillar silhouettes. */
/** @type {import('./engine/world/bake.js').StageDef} */
const foreStage = { name: 'fore', paint(ctx) {
  const P = ctx.layers.fore;
  // the near rim of the vault: a heavy segmental arch per 420 px of layer, deep at its springing, broken stones
  const rimY = (/** @type {number} */ x) => { const p = ((x % 420) + 420) % 420 / 420, d = Math.abs(p - 0.5) * 2; return 17 + Math.round(38 * d ** 3 + 3 * hash(x >> 2, 9)); };
  const edge = shapeFn(0, 0, P.w, 60, (x, y) => (y < rimY(x) ? (y >= rimY(x) - 2 ? 2 : y >= rimY(x) - 7 ? 3 : 1) : 0));
  paintSurface(P, edge, formFlat(), { ramp: [STONE[0], STONE[1], STONE[2]], body: 1, occ: 0, light: { unlit: true } }, { z: 0.14, part: 3 });
  paintSurface(P, edge, formFlat(), { ramp: PR.r5, body: 1, occ: 0, light: { unlit: true } }, { z: 0.14, part: 1 });
  paintSurface(P, edge, formFlat(), { ramp: [STONE[1], STONE[2], STONE[3]], body: 1, occ: 0, light: { unlit: true } }, { z: 0.14, part: 2 });
  for (const wx of [-14, 700, 1250, 1800, 2090]) {
    const x0 = Math.round(ctx.toLayerX('fore', wx));
    const pil = shapeFn(x0 - 2, 0, 34, P.h, (x, y) => (x >= x0 + Math.round(1.5 * Math.sin(y * 0.05)) && x < x0 + 30 ? 1 : 0));
    paintSurface(P, pil, formFlat(), { ramp: PR.r6, body: 1, pattern: patternOf('courses', { cell: 14, seed: 71 + x0, jitter: 0.3 }), detail: 0.7, occ: 0, light: { unlit: true } }, { z: 0.14 });
    paintSurface(P, shapeFn(x0 - 2, 0, 34, P.h, (x, y) => { const e = x0 + Math.round(1.5 * Math.sin(y * 0.05)); return x >= e + 3 && x < e + 9 ? 1 : 0; }), formFlat(), { ramp: [STONE[0], STONE[1], STONE[2]], body: 1, occ: 0, light: { unlit: true } }, { z: 0.1395, ztest: false });
    paintSurface(P, shapeFn(x0 - 2, 0, 34, P.h, (x, y) => (x === x0 + 1 + Math.round(1.5 * Math.sin(y * 0.05)) || x === x0 + 2 + Math.round(1.5 * Math.sin(y * 0.05)) ? 1 : 0)), formFlat(), { ramp: [STONE[1], STONE[2], STONE[3]], body: 1, occ: 0, light: { unlit: true } }, { z: 0.139, ztest: false });
  }
} };

/** the foot of a pier at world x: the quay top under it, else the water */
function footAt(/** @type {number} */ x) {
  for (const [a, b, t] of SLABS) if (x >= a && x < b && !RAISED.some((r) => r[0] === a)) return t;
  return WATER_Y + 2;
}

// ---- 4. The hero: a hooded lamplighter with a pole and a flame ----------------------------------------------------
const HERO_H = 28, END = Math.ceil(HERO_H / 2);
const MAP = createTilemap(GRID, { inset: END });
const HERO = createHero({ H: HERO_H, skin: SKIN, top: CLOAK, legs: LEGS, hair: CLOAK, hairLen: 0.24, hem: 0.1, brow: HOOD[1], outline: INK, head: 0.32,
  z: Z.HERO, name: 'hero', face: { lift: 2 }, cloth: { joint: 'neck', ramp: CLOAK.slice(0, 5), n: 6, w0: 6, w1: 8, gravity: 200 },
  ground: (x, y) => MAP.groundBelow(x, y - 2, H) });
const IDLE = createVirtualInput(['left', 'right', 'up', 'down', 'jump']);
const S_POLE = makeStyle({ z: Z.HERO - 0.006, occ: 0, emis: 0 });
const S_FLAME = makeStyle({ z: Z.HERO - 0.008, occ: 0, emis: 120 });
const S_DOOR = makeStyle({ z: Z.WALL - 0.004, occ: 0, emis: 0 });
const S_GLOW = makeStyle({ z: Z.WALL - 0.002, occ: 0, emis: 60 });
const S_CHAIN = makeStyle({ z: Z.FRONT, occ: 0, emis: 0 });
const POLE_L = 24;

/** the door's swing over its 0..1 clock: the latch gives a crack of light and holds, then the leaves swing in fast,
 *  overshoot a little and settle back (ease-out-back) */
const doorOpen = (/** @type {number} */ t) => {
  if (t <= 0) return 0;
  if (t < 0.18) return 0.06 * Math.min(1, t / 0.06);
  const u = Math.min(1, (t - 0.18) / 0.82) - 1, c = 1.6;
  return 0.06 + 0.94 * (1 + (c + 1) * u * u * u + c * u * u);
};
/** drips from the vault into open water: x, period s, phase s (a pure function of the run's time) */
const DRIPS = [[412, 2.3, 0.4], [436, 3.1, 1.7], [996, 2.7, 0.9], [1094, 3.5, 2.2], [1184, 2.9, 0.2], [1520, 2.5, 1.3], [1540, 3.3, 2.8], [800, 3.9, 1.1], [905, 2.6, 0.6], [1930, 3.4, 2.0]];
const DRIP_G = 520, DRIP_TOP = 26, DRIP_FALL = Math.sqrt(2 * (WATER_Y - DRIP_TOP) / DRIP_G);
const S_DRIP = makeStyle({ z: Z.FRONT + 0.01, occ: 0, emis: 0 });
/** chains hanging from the vault: x, length (the hanging lamp's chain is its own) */
const CHAINS = [[188, 46], [486, 152], [1010, 54], [1268, 150], [1470, 40], [1912, 118], [2130, 150]];

// ---- 5. The run -------------------------------------------------------------------------------------------------
const isSolid = (/** @type {number} */ x, /** @type {number} */ y) => { const tx = x >> 3, ty = y >> 3; return tx >= 0 && ty >= 0 && tx < GRID.w && ty < GRID.h && GRID.kinds[ty * GRID.w + tx] === 1; };

/** @param {any} app */
function createSim(app, /** @type {any} */ baked) {
  const seed = app.seed, demo = !!app.param('demo', false), x0 = app.param('x', START_X), preLit = app.param('lit', 0);
  const cam = createCamera({ viewW: W, viewH: H, seed });
  const sim = {
    cam, demo, done: false, stuck: 0, lit: 0, tick: 0, runTicks: 0, finishTick: -1, doorT: 0,
    world: /** @type {any} */ (null), ctl: /** @type {any} */ (null), pilot: /** @type {any} */ (null),
    life: /** @type {any} */ (null), wind: /** @type {any} */ (null), sea: /** @type {any} */ (null), refl: /** @type {any} */ (null),
    lamps: /** @type {any[]} */ ([]), flares: /** @type {{ x: number, y: number, t: number }[]} */ ([]),
    reach: { t: -1, x: 0, y: 0 }, safe: [0, 0], sunk: -1, stepAcc: 0, started: false,
    reset() {
      const sx = x0, sy = standY(sx);
      sim.world = createMoverWorld(MAP);
      sim.ctl = createPlatformer(sim.world, sx - 4, sy - 16, { feel: { RUN_MAX: 112, INPUT_BUFFER: 0.12, COYOTE_TIME: 0.11 },
        onEvent: (/** @type {string} */ type, /** @type {any} */ e) => { app.events.emit(type, e); if (type === 'land' && sim.started) app.audio.play('land', { x: e.x, y: e.y, gain: 0.35 }); if (type === 'jump') app.audio.play('jump', { gain: 0.25 }); } });
      const route = [];
      for (const [i, l] of LAMPS.entries()) { route.push({ to: l.x - (i === 2 ? 6 : 12) }, { wait: 0.5 }); }
      route.push({ to: GOAL_X });
      sim.pilot = createPilot(sim.ctl, route, { onEvent: (/** @type {string} */ type) => { if (type === 'stuck') sim.stuck++; } });
      sim.done = false; sim.stuck = 0; sim.lit = 0; sim.tick = 0; sim.runTicks = 0; sim.finishTick = -1; sim.doorT = 0;
      sim.flares.length = 0; sim.reach.t = -1; sim.sunk = -1; sim.safe = [sim.ctl.body.x, sim.ctl.body.y]; sim.started = demo;
      HERO.reset(sim.ctl.anim.x, sim.ctl.anim.y, 1);
      sim.wind = createWind({ x: S.len(6), gust: S.len(8), seed });
      ENV.areas.length = 0;
      sim.life = createLife({ wind: sim.wind, events: app.events, collider: createCollider({ tilemap: MAP }), view: [W, H], seed, layers: B.stack });
      sim.lamps = LAMPS.map((l, i) => {
        const foot = l.kind === 'post' ? standY(l.x) : 0;
        const fixture = l.kind === 'post' ? { preset: 'post', post: Math.max(8, foot - l.y - 4), colors: [IRON[0], IRON[2], IRON[3]] }
          : l.kind === 'bracket' ? { preset: 'bracket', side: l.side ?? -1, arm: 7, colors: [IRON[0], IRON[2], IRON[3]] }
            : { preset: 'lantern', colors: [IRON[0], IRON[2], IRON[3]] };
        return sim.life.add(createLamp({ x: l.x, y: l.y, color: LAMP_HEX, radius: LAMP_R, intensity: LAMP_I, model: 'flame', lit: i < preLit,
          proximity: { radius: l.kind === 'hanging' ? 36 : 26 }, fixture, palette: PALETTE.colors ?? undefined, spill: { w: 190, h: 150, shape: 'pool', gain: 1.3, falloff: 0.3, onMaterial: 1 }, name: `lamp${i + 1}`, important: i === 0 }));
      });
      sim.lit = Math.min(preLit, LAMPS.length);
      // bats hang under the vault ribs and scatter when the light comes near
      for (const [bx, n] of [[560, 3], [1262, 4], [1900, 3]]) sim.life.add(createCritters({ x: bx, y: 24, count: n, spacing: 9, preset: 'bats', scare: 64, colors: [0x15110f, 0x2a2420, 0x463c34], seed: seed + bx }));
      // far bats wheel in front of the back wall, in that plane's own px
      const bg1 = B.stack.planes.find((p) => p.name === 'bg1');
      if (bg1) for (const [bx, by] of [[150, 92], [400, 58], [520, 80], [930, 100], [1330, 86], [1700, 96]]) sim.life.add(createCritters({ x: bx, y: by, count: 2, spacing: 14, preset: 'bats', perch: 'none', roam: 16, colors: [0x15110f, 0x2a2420, 0x463c34], seed: seed + bx * 3, plane: bg1 }));
      // and farther off, in the second arcade's own px, a few more in its hazed tones
      const bg2 = B.stack.planes.find((p) => p.name === 'bg2');
      if (bg2) for (const [bx, by] of [[260, 70], [700, 92], [1150, 76]]) sim.life.add(createCritters({ x: bx, y: by, count: 2, spacing: 12, preset: 'bats', perch: 'none', roam: 14, colors: [0x222b36, 0x2c3642, 0x37424f], seed: seed + bx * 7, plane: bg2 }));
      // chains with hooks from the vault: they sway in the one wind and ring when the hero brushes one
      for (const [cx, len] of CHAINS) sim.life.add(createHanger({ x: cx, y: 22, len, preset: 'hook', colors: [IRON[0], IRON[1], IRON[2], IRON[3]], seed: seed + cx, z: Z.FRONT }));
      // long chains hang from the near vault in the fore plane's own px: dark, slow, swinging in the same wind
      const foreP = B.stack.layers.find((/** @type {any} */ l) => l.name === 'fore');
      if (foreP) for (const [fx, len] of [[420, 74], [1060, 96], [1690, 64], [2310, 88]]) sim.life.add(createHanger({ x: fx, y: 10, len, preset: 'hook', colors: [0x08090c, 0x101218, 0x1a1d24, 0x262a32], seed: seed + fx * 5, plane: foreP }));
      // the haze behind the far arches drifts in slow bands
      const skyL = baked.layers.find((/** @type {any} */ l) => l.name === 'sky');
      if (skyL) sim.life.add(createRowDrift({ layer: skyL, rows: [{ y: 40, h: 52, speed: 1.2 }, { y: 92, h: 46, speed: -1.6 }, { y: 138, h: 46, speed: 2.2 }, { y: 184, h: 48, speed: -1.1 }] }));
      sim.sea = sim.life.add(createWaterSurface({ x: 0, y: WATER_Y, w: SW, cols: SW / 4, amp: 3, swell: 0.2, colors: [WATER[2], WATER[1], WATER[4]], depth: 3,
        splash: true, seed }));
      sim.refl = sim.life.add(createReflection({ axis: 'y', line: WATER_Y, x: 0, y: WATER_Y + 1, w: SW, h: SH - WATER_Y - 1, alpha: 0.55, tint: 0xa8b8d0,
        gap: 0, jitter: 1, hz: 4, fade: 0.45, seed, streak: { gain: 1, alpha: 0.8 } }));
      cam.setScene({ pxW: GRID.pxW, pxH: SH });
      cam.snap(sim.ctl.body);
    },
    /** One fixed tick. @param {number} dt @param {any} input */
    step(dt, input) {
      const { world, ctl, pilot, life, wind } = sim;
      sim.tick++;
      if (!sim.started && (input.down('left') || input.down('right') || input.down('jump'))) sim.started = true;
      if (sim.started && sim.finishTick < 0) sim.runTicks++;
      world.update(dt);
      if (demo) pilot.update(dt);
      if (sim.sunk < 0) ctl.update(dt, demo ? pilot.input : input);
      const A = ctl.anim;
      // a safe place: grounded with stone under both edges of the body
      if (A.grounded && isSolid(ctl.body.x - 14, ctl.body.y + 17) && isSolid(ctl.body.x + 22, ctl.body.y + 17)) sim.safe = [ctl.body.x, ctl.body.y];
      // into the water: a splash, a held breath, back on the last safe stone
      if (sim.sunk < 0 && A.y > WATER_Y + 2) { sim.sunk = 0; sim.sea.splash(A.x, Math.max(120, A.vy)); app.audio.play('splash', { x: A.x, y: WATER_Y }); }
      if (sim.sunk >= 0 && ++sim.sunk > 32) { ctl.place(sim.safe[0], sim.safe[1]); sim.sunk = -1; HERO.reset(ctl.anim.x, ctl.anim.y, ctl.anim.facing); }
      if (A.grounded && Math.abs(A.vx) > 20) { sim.stepAcc += Math.abs(A.vx) * dt; if (sim.stepAcc > 13) { sim.stepAcc = 0; app.audio.play('step', { x: A.x, y: A.y, gain: 0.18 }); } }
      if (sim.sunk < 0) HERO.update(dt, A, wind.sample);
      life.actor(ctl.body, A.vx, A.vy);
      life.update(dt, cam);
      // lamps that caught this tick: count, flare, the pole's reach, a chime
      let n = 0; for (const l of sim.lamps) if (l.lit) n++;
      if (n > sim.lit) {
        for (const l of sim.lamps) if (l.lit && !l._seen) { l._seen = true; sim.flares.push({ x: l.x, y: l.y, t: 0 }); sim.reach = { t: 0, x: l.x, y: l.y }; app.audio.play('chime', { x: l.x, y: l.y, pitch: 1 + n * 0.06 }); }
        sim.lit = n;
        if (n === LAMPS.length && sim.finishTick < 0) { sim.finishTick = sim.tick; app.audio.play('door_open', { pitch: 0.6 }); }
      }
      for (const l of sim.lamps) if (l.lit) l._seen = true;
      for (const f of sim.flares) f.t += dt;
      while (sim.flares.length && sim.flares[0].t > 0.6) sim.flares.shift();
      if (sim.reach.t >= 0) { sim.reach.t += dt; if (sim.reach.t > 0.5) sim.reach.t = -1; }
      if (sim.finishTick >= 0) sim.doorT = Math.min(1, sim.doorT + dt / 1.4);
      const tn = sim.tick / 60, tp = (sim.tick - 1) / 60;
      for (const [dx, per, ph] of DRIPS) {
        const a = (tn + ph) % per, b = (tp + ph) % per;
        if (a >= DRIP_FALL + 0.5 && b < DRIP_FALL + 0.5) { life.impact(dx, WATER_Y, 1, 200); if (Math.abs(dx - A.x) < 260) app.audio.play('drip', { x: dx, y: WATER_Y, gain: 0.12 }); }
      }
      if (A.x >= GOAL_X - 2 && sim.finishTick >= 0) sim.done = true;
      // attract mode loops: a while after the door, the run starts again
      if (demo && sim.finishTick >= 0 && sim.tick - sim.finishTick > 60 * 7) sim.reset();
      cam.update(dt, ctl.body);
    },
  };
  sim.reset();
  return sim;
}

/** the y of the walking surface at world x (top of the first solid tile from above under the play band) */
function standY(/** @type {number} */ x) {
  const tx = Math.max(0, Math.min(GRID.w - 1, x >> 3));
  for (let ty = 4; ty < GRID.h; ty++) if (GRID.kinds[ty * GRID.w + tx] === 1) return ty * 8;
  return WATER_Y;
}

// ---- 6. The scene -----------------------------------------------------------------------------------------------
let lifeStats = () => /** @type {any} */ (null);
let frameLights = /** @type {any[]} */ ([]);
const THEME = createUiTheme({ text: 0xd8c8a8, ink: 0x07090c, shadow: 0x07090c });
const pole = new Float64Array(2);
const flick = (/** @type {number} */ t, /** @type {number} */ k) => hash(Math.floor(t * 9), k);   // held steps, 9 a second

/** @param {any} app */
function level(app) {
  const baked = bakeScene({ grid: GRID, layers: B.stack.layers, stages: [skyStage, farStage, midStage, backStage, playStage, foreStage], view: [W, H], size: B.size, seed: B.seed });
  const sim = createSim(app, baked);
  lifeStats = () => sim.life.stats;
  const FLAME_LIN = hexToLinear(FLAME_HEX), LAMP_LIN = hexToLinear(LAMP_HEX), DOOR_LIN = hexToLinear(0xffc888);
  return {
    camera: sim.cam,
    enter() {
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('game');
      app.setLayers(baked);
    },
    update(/** @type {number} */ dt) {
      if (app.input.pressed('restart')) sim.reset();
      sim.step(dt, app.input);
    },
    time(/** @type {number} */ t) {
      sim.reset();
      for (let i = 0, n = Math.round(t / STEP); i < n; i++) sim.step(STEP, IDLE);
    },
    render(/** @type {any} */ r) {
      const b = r.batch, T = sim.tick / 60;
      frameLights = [];
      // the great door: two leaves that swing in (narrowing) as the glow behind them comes up
      const { x: dx, y: dy, w: dw, h: dh } = DOOR, dsy = dy + dw / 2, open = doorOpen(sim.doorT);
      if (open > 0) {
        b.style(S_GLOW);
        const lv = Math.ceil(open * 4);
        for (let y = dy; y < dy + dh; y++) {
          const span = y < dsy ? Math.floor(Math.sqrt(Math.max(0, (dw / 2) ** 2 - (dsy - y - 0.5) ** 2))) : dw / 2;
          const c = y > dy + dh - 10 ? DOORGLOW[Math.min(4, lv)] : DOORGLOW[Math.min(4, lv - 1 + (y > dsy ? 1 : 0))];
          b.rect(dx + dw / 2 - span, y, span * 2, 1, c);
        }
        const lvl = Math.round(open * 8) / 8;
        r.addLight({ x: dx + dw / 2, y: dy + dh * 0.6, color: DOOR_LIN, intensity: 1.6 * lvl, radius: 150, kind: 'point', soft: true });
      }
      b.style(S_DOOR);
      const leafW = Math.max(2, Math.round((dw / 2) * (1 - open * 0.85)));
      for (const side of [0, 1]) {
        const lx = side ? dx + dw - leafW : dx;
        for (let y = dy; y < dy + dh; y++) {
          const span = y < dsy ? Math.floor(Math.sqrt(Math.max(0, (dw / 2) ** 2 - (dsy - y - 0.5) ** 2))) : dw / 2;
          const xa = Math.max(lx, dx + dw / 2 - span), xb = Math.min(lx + leafW, dx + dw / 2 + span);
          if (xb <= xa) continue;
          for (let x = xa; x < xb; x += 1) {
            const k = (x - lx) % 8, band = (y - dy) % 22 < 3;
            b.rect(x, y, 1, 1, band ? IRON[k === 0 ? 1 : 2] : WOOD[k === 0 ? 0 : k === 7 ? 1 : 2 + ((hash(x - lx, side) * 1.6) | 0)]);
          }
        }
      }
      b.style(S_CHAIN);
      // the hanging lamp's chain
      const hl = LAMPS[2];
      for (let y = 20, k = 0; y < hl.y - 5; y += 3, k++) { if (k & 1) b.rect(hl.x, y, 1, 3, IRON[3]); else { b.rect(hl.x - 1, y, 1, 3, IRON[2]); b.rect(hl.x + 1, y, 1, 3, IRON[1]); } }
      b.style(S_DRIP);
      for (const [dx, per, ph] of DRIPS) {
        const a = (T + ph) % per;
        if (a < 0.5) { const sw = a < 0.25 ? 1 : 2; b.rect(dx, DRIP_TOP - 1, 1, sw, 0x6a7a8a); continue; }   // the bead swells at the stone
        const tf = a - 0.5; if (tf >= DRIP_FALL) continue;
        const y = Math.round(DRIP_TOP + 0.5 * DRIP_G * tf * tf);
        b.rect(dx, y, 1, tf > 0.15 ? 3 : 2, 0x8a9aaa);
      }
      sim.life.draw(r.batch, 0, r.camera);
      if (sim.sunk < 0 || sim.sunk < 4) {
        HERO.draw(r);
        // the pole: from the near hand, up and forward; it leans toward a lamp while it lights it
        const R = HERO.R, J = R.J, f = R.fig.facing ?? 1;
        R.at(J.handU[0], J.handV[0], pole);
        const hx = Math.round(HERO.x) + pole[0], hy = Math.round(HERO.y) + pole[1];
        let ang = (f > 0 ? -1 : -1) * (Math.PI * 0.36), ax = Math.cos(ang) * f, ay = Math.sin(ang);
        if (sim.reach.t >= 0) {
          const k = Math.sin(Math.min(1, sim.reach.t / 0.5) * Math.PI), tx = sim.reach.x - hx, ty = sim.reach.y - hy, L = Math.hypot(tx, ty) || 1;
          ax = ax * (1 - k) + (tx / L) * k; ay = ay * (1 - k) + (ty / L) * k; const n = Math.hypot(ax, ay); ax /= n; ay /= n;
        }
        const bx = Math.round(hx - ax * 5), by = Math.round(hy - ay * 5), tx = Math.round(hx + ax * POLE_L), ty = Math.round(hy + ay * POLE_L);
        b.style(S_POLE);
        b.line(bx, by, tx, ty, 1, WOOD[3]);
        b.rect(tx - 1, ty - 1, 3, 2, IRON[2]);          // the brass cup at the tip
        // the flame: held flicker steps, emissive (the bloom makes its glow)
        const fl = flick(T, 1), h2 = fl > 0.6 ? 4 : 3;
        b.style(S_FLAME);
        b.rect(tx - 1, ty - 3, 3, 2, FLAME[1]);
        b.rect(tx, ty - 2 - h2 + 1, 1, h2, FLAME[3]);
        if (fl > 0.3) b.rect(tx + (fl > 0.7 ? 1 : -1), ty - 4, 1, 1, FLAME[2]);
        const fi = 1.0 + (Math.round(flick(T, 2) * 4) - 2) * 0.02;
        r.addLight({ x: tx, y: ty - 3, color: FLAME_LIN, intensity: fi * 0.7, radius: 66, kind: 'point' });
        sim.refl.light(tx, ty - 3, FLAME_HEX, 44);
        frameLights.push({ name: 'flame', x: tx, y: ty - 3, radius: 72, kind: 'point', intensity: fi, color: FLAME_LIN, emis: 120 });
      }
      sim.life.draw(r.batch, 1);
      // the flare of a lamp that has just caught: a hot core over the glass, then sparks thrown up and falling
      b.style(S_FLAME);
      for (const fz of sim.flares) {
        const t = fz.t;
        if (t < 0.25) { const c = t < 0.12 ? FLAME[4] : FLAME[3]; b.rect(fz.x - 1, fz.y - 2, 3, 4, c); b.rect(fz.x - 2, fz.y - 1, 5, 2, FLAME[2]); }
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI / 2 + (hash(k, fz.x) - 0.5) * 2.4, v = 40 + hash(k, fz.x + 1) * 50, life = 0.35 + hash(k, fz.x + 2) * 0.25;
          if (t > life) continue;
          const sx = Math.round(fz.x + Math.cos(a) * v * t), sy = Math.round(fz.y + Math.sin(a) * v * t + 0.5 * 260 * t * t);
          b.rect(sx, sy, 1, 1, t < life * 0.5 ? FLAME[3] : FLAME[1]);
        }
      }
      // a dark lamp still catches the cold light on its glass: a pale glint that marks the next thing to light
      b.style(S_DRIP);
      for (const l of sim.lamps) if (!l.lit) { b.rect(l.x - 1, l.y - 1, 1, 2, 0x9aaabb); if (((T * 0.7 + l.x * 0.01) % 3) < 0.12) b.rect(l.x - 1, l.y - 1, 1, 1, 0xd8e2ea); }
      // warm motes in the air round each burning lamp: slow closed-form drifts, held to whole px
      for (const l of sim.lamps) if (l.lit) for (let k = 0; k < 3; k++) {
        const ph = hash(k, l.x) * 20, per = 5 + hash(k, l.x + 3) * 3, u = ((T + ph) % per) / per;
        const mx = Math.round(l.x + Math.sin(u * 6.283 + k * 2.1) * (8 + 5 * k)), my = Math.round(l.y + 8 - u * 34 + Math.sin(T * 0.7 + k) * 2);
        if (u > 0.08 && u < 0.92) b.rect(mx, my, 1, 1, u < 0.5 ? FLAME[2] : FLAME[1]);
      }
      for (const l of sim.lamps) if (l.level > 0) sim.refl.light(l.x, l.y, LAMP_HEX, Math.round(80 * Math.min(1, l.level)));
      if (open > 0) sim.refl.light(dx + dw / 2, dy + dh * 0.7, 0xffc888, Math.round(110 * open));
      sim.life.drawFx(r.fx);
      sim.life.lights(r);
      sim.life.areas(ENV);
      // a lamp that catches flares: a wider, stronger light that falls back in held eighths
      for (const fz of sim.flares) {
        const k = Math.max(0, 1 - fz.t / 0.6), lv = Math.ceil(k * 8) / 8;
        if (lv > 0) r.addLight({ x: fz.x, y: fz.y, color: LAMP_LIN, intensity: 1.4 * lv, radius: 150, kind: 'point', gi: 0 });
      }
      for (const l of sim.lamps) if (l.lit) frameLights.push({ name: l.name ?? 'lamp', x: l.x, y: l.y, radius: LAMP_R, kind: 'point', intensity: LAMP_I, color: LAMP_LIN, emis: 150 });
    },
    drawUi(/** @type {any} */ ui) {
      const n = sim.lit, N = LAMPS.length;
      // the HUD: a small lamp glyph and the count
      ui.rect(7, 7, 5, 7, 0x07090c); ui.rect(8, 8, 3, 5, n ? 0xffb45a : 0x2a2420); ui.rect(9, 5, 1, 2, 0x3a332d);
      uiText(ui, `${n}/${N}`, 15, 6, THEME, { color: n === N ? 0xffd88e : 0xd8c8a8 });
      if (!sim.started && !sim.demo) {
        uiText(ui, 'LIGHT EVERY LAMP', W / 2, H - 28, THEME, { align: 'center', color: 0xe0b070 });
        uiText(ui, 'ARROWS / A D  MOVE   SPACE  JUMP   R  RESTART', W / 2, H - 16, THEME, { align: 'center', color: 0x9aa4ae });
      }
      if (sim.finishTick >= 0 && sim.tick - sim.finishTick > 50) {
        const s = Math.floor(sim.runTicks / 60), msg = `ALL LAMPS LIT  -  TIME ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        ui.rect(W / 2 - 92, 40, 184, 30, 0x07090c, 0.72);
        ui.rect(W / 2 - 92, 40, 184, 1, 0x8a6a40); ui.rect(W / 2 - 92, 69, 184, 1, 0x8a6a40);
        uiText(ui, msg, W / 2, 46, THEME, { align: 'center', color: 0xffd88e });
        uiText(ui, sim.demo ? 'THE LAMPLIGHTER' : 'R  RESTART', W / 2, 57, THEME, { align: 'center', color: 0x9aa4ae });
      }
    },
    inspect() {
      const A = sim.ctl.anim;
      return { x: Math.round(A.x), y: Math.round(A.y), vx: Math.round(A.vx), vy: Math.round(A.vy), grounded: !!A.grounded, state: A.state, pose: HERO.states.state,
        camX: Math.round(sim.cam.x), lit: sim.lit, done: sim.done, finish: sim.finishTick, runTicks: sim.runTicks, stuck: sim.stuck, sunk: sim.sunk,
        palette: BUDGET.count, warnings: [...B.warnings, ...sim.life.warnings], pilot: sim.pilot.report(), life: { ...sim.life.stats } };
    },
    boxes() { const A = sim.ctl.anim; return [{ name: 'hero', role: 'hero', state: HERO.states.state, x: A.x - 10, y: A.y - HERO_H - 2, w: 20, h: HERO_H + 2 }]; },
  };
}

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
const app = await createApp({ canvas, width: W, height: H, seed: B.seed, scenes: { level }, initial: 'level',
  input: { preset: 'platformer', extraActions: ['restart'], extraKeys: { KeyR: ['restart'], KeyW: ['up', 'jump'], ArrowUp: ['up', 'jump'] } },
  rendererOptions: { depth: B.stack.depth }, audio: { manifest: {}, storageKey: 'lamplighter.audio' } });
const page = /** @type {any} */ (globalThis).__px;
if (page) { page.life = () => lifeStats(); page.lights = () => frameLights; }
app.start();
canvas.focus();
canvas.addEventListener('pointerdown', () => canvas.focus());
