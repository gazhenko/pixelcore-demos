// @ts-check
// Kelp Cathedral — inside a giant-kelp forest looking slightly up at the sea surface. 270×480, an 8 s seamless loop.
// One swell sways every kelp column (phase by height and by plane); one function, sunAt(x, y, t), places the light
// shafts in the water, the key on the play and fore planes (the darkness map), the caustic net on the floor and the
// brightness of the drifting plankton. Three travelling waves (WAVES) are the sea surface: the band at the top is
// their height seen from below, the caustic net on the floor their crests focused onto the rock.
import plan from './plan.json' with { type: 'json' };
import {
  createApp, setFrame, withUrlEnv, STEP, bakeScene, layerStack, mergeEnv, keyLight, hexToLinear, mixHex,
  rampFrom, buildPalette, registerPalette, mixRamps, litRamp, veilTones, paletteBudget,
  paintSurface, shapeCurve, shapeEllipse, shapePoly, shapeBlob, shapeEdge, shapeOp, shapeMove, shapeRect, shapeFn,
  formFlat, formRound, formRelief, patternOf, patternSum, skyGradient, bakeOcclusion, OCC_CAST,
  createLife, createWarp, fieldOf, loopParticles, cycle, wave, makeRng, hash2, makeStyle, materialId,
} from './engine/pixelcore.js';

const T = 8;  // THE LOOP, seconds
const [W, H] = /** @type {[number, number]} */ (plan.size);
const S = setFrame(W, H);
const SEED = 11, TAU = Math.PI * 2;
const HS = Math.round(H * 0.085);  // the sea-surface band: rows 0 .. HS-1

// ---------------------------------------------------------------- ramps (dark → light unless said)
const WATER = rampFrom([0xbfe4d0, 0x84c2b2, 0x4e928c, 0x2e6e72, 0x205666, 0x184356], 13);  // TOP → bottom (bright first)
const SURF = [0x4f8e8c, 0x7fb8ae, 0xb4dccc, 0xdff2e4, 0xf8fcf0];  // the surface seen from below: trough → glint
const KELP = rampFrom([0x12160a, 0x2e3412, 0x5c5a20, 0xa27e2c, 0xeab852], 10);
const ROCK = rampFrom([0x101619, 0x2e383a, 0x5a625c, 0x8a8a7a, 0xbab4a0], 9);
const CORAL = rampFrom([0x2e1020, 0x6a2a3a, 0xa24c5a, 0xd88a88, 0xf4c2b4], 6);
const URCHIN = rampFrom([0x140a1c, 0x3a1a4a, 0x6a3a7a, 0xa070b0], 5);
const FISH = [0x1c303e, 0x3a5664, 0xa8c4c8, 0xdcecea, 0xfaffff];
const BUBBLE = [0x8cc8c4, 0xe4f8f2];
const BEAM = 0xfff0c8;  // the light in the water, added

// ---------------------------------------------------------------- planes, light
const stack = layerStack({ planes: 3, near: [{ name: 'fore', z: 0.22, parallax: 1.1 }], sky: true,
  haze: { color: 0x2a6670, from: 0.24, to: 0.7 }, quiet: true });
const [P1, P2, P3] = stack.planes;  // bg1 (nearest) … bg3
const PLAY = 'surface';
const KEY = { azimuth: 105, elevation: 40, behind: true, color: [1, 0.77, 0.46], intensity: 2.0 };
const ENV0 = stack.apply(mergeEnv({
  palette: 'kelp', loop: T,
  ambient: { near: [0.035, 0.075, 0.085], far: [0.07, 0.15, 0.17], form: 0.45 },
  sun: { color: KEY.color, intensity: KEY.intensity },
  gi: { sky: [0.03, 0.07, 0.08], skyBelow: 0.2 },
  bloom: { halo: 0, threshold: 0.95 },
  lights: { dither: 0.02 },
  dark: 1, darkAmbient: 0.45, darkFar: 0,
  litClamp: 0.85,
  rim: { gain: 0.25 },
}, keyLight({ azimuth: KEY.azimuth, elevation: KEY.elevation, behind: true, face: 0.3 })));
const ENV = withUrlEnv(ENV0);

// ---------------------------------------------------------------- palette: what the light and the air make
const sunMax = ENV.sun.color.map((/** @type {number} */ c) => c * ENV.sun.intensity * 1.75);
const fillN = ENV.ambient.near, LC = ENV.litClamp ?? 0.85;
const LAMP_CORE = hexToLinear(0xffe0a8).map((c) => c * 0.8 * 3);  // a landing pool's core (intensity × lights.k)
const o6 = { steps: 7, from: 0, to: 1, litClamp: LC, fill: fillN };
const fogOf = (/** @type {any} */ p) => ENV.fog?.layers?.[p.name]?.color ?? ENV.fog.far;
const FAR_TONES = stack.planes.map((p) => p.detail);  // placeholder, replaced below
const farRamp = (/** @type {any} */ p, /** @type {number[]} */ ramp) => litRamp(ramp, sunMax, { steps: 6, from: 0, to: 1, litClamp: LC,
  fill: ENV.ambient.far, fog: fogOf(p), fogAmount: p.haze });
const RAMPS = [
  WATER, SURF, KELP, ROCK, CORAL, URCHIN, FISH, BUBBLE,
  ...mixRamps([KELP.slice(1, 8), ROCK.slice(1, 7), CORAL.slice(1, 5)], [sunMax], o6),
  litRamp(KELP.slice(3, 10), sunMax.map((c) => c * 1.6), { ...o6, steps: 7 }),  // lit through: amber
  farRamp(P1, KELP.slice(1, 8)), farRamp(P2, KELP.slice(1, 7)), farRamp(P3, KELP.slice(1, 6)),
  farRamp(P1, ROCK.slice(1, 6)), farRamp(P2, ROCK.slice(1, 5)), farRamp(P3, ROCK.slice(1, 5)),
  veilTones(WATER.slice(0, 11), BEAM, [0.05, 0.1, 0.15], 'add'),
  // where a shaft lands: kelp, rock and crust under the soft pool, alone and over the key
  ...mixRamps([KELP.slice(2, 8), ROCK.slice(2, 7), CORAL.slice(1, 5)], [LAMP_CORE], { ...o6, steps: 8 }),
  litRamp(KELP.slice(3, 9), LAMP_CORE, { ...o6, steps: 8, fill: fillN.map((f, i) => f + sunMax[i] * 0.5) }),
  litRamp(ROCK.slice(3, 8), LAMP_CORE, { ...o6, steps: 8, fill: fillN.map((f, i) => f + sunMax[i] * 0.5) }),
  FISH.map((c) => mixHex(c, P1.hex, 0.35)),
];
const BUDGET = paletteBudget({ ramps: RAMPS });
registerPalette('kelp', buildPalette({ ramps: RAMPS }));
void FAR_TONES;

// ---------------------------------------------------------------- the one cause of light: shafts from the surface
const HOLD = 5;  // Hz of held steps: 12 ticks at 60, 5 frames at 25 fps, 6 at 30
/** the light's held time on frame f of the hold (0 = the sway's frame): every part holds 0.2 s; the shafts and the
 *  caustic net step on frames of their own, so a stop is spread over the hold, and each steps one frame from the sway
 *  (parts that share px a frame apart read as one beat; two or three frames apart they limp) */
const heldT = (/** @type {number} */ t, /** @type {number} */ f) => Math.floor((t - (f - 0.5) / 25) * HOLD) / HOLD;
const SHAFT_F = 1, NET_F = 4;  // the frame the shafts step on and the frame the caustic net steps on
// The sun ray's travel direction in the picture (down and to the right). A shaft is a band of u = x - y·DX/DY.
const DX = 0.3, DY = 1, SL = DX / DY;
const SHAFTS = [  // u at the surface, width at the top, length (share of H), strength, drift and shimmer counts
  { u: 14, w: 18, len: 0.84, a: 1.0, n: 1, m: 3, ph: 0.1 },
  { u: 70, w: 26, len: 0.92, a: 1.0, n: 1, m: 4, ph: 0.55 },
  { u: 112, w: 10, len: 0.6, a: 0.7, n: 2, m: 5, ph: 0.3 },
  { u: 150, w: 22, len: 0.88, a: 0.95, n: 1, m: 3, ph: 0.8 },
  { u: 208, w: 14, len: 0.7, a: 0.8, n: 1, m: 4, ph: 0.4 },
];
/** each shaft's state at time t: centre u, half width at the surface, strength (whole px, held levels) */
const SH = SHAFTS.map(() => ({ u: 0, hw: 0, a: 0, len: 0, reach: [1, 0.72, 0.42] }));
function shaftsAt(/** @type {number} */ t0) {
  for (let i = 0; i < SHAFTS.length; i++) {
    const s = SHAFTS[i], q = SH[i], t = heldT(t0, SHAFT_F);
    q.u = Math.round(s.u + 5 * wave(t, T, s.n, s.ph));
    q.hw = Math.round(s.w / 2 + wave(t, T, s.m, s.ph * 1.7));
    q.a = s.a;  // a whole shaft that steps in strength re-tones thousands of px on one frame: it shimmers at its edges
    q.len = s.len * H;
    // shimmer: each nested band's reach flickers a few px along the light (its end moves, the shaft does not re-tone)
    for (let j = 0; j < 3; j++) q.reach[j] = [1, 0.72, 0.42][j] * (1 + 0.035 * Math.round(wave(t, T, s.m + 2 * j, s.ph + 0.31 * j)));
  }
}
/** 0..1: the shaft light at (x, y) now (after shaftsAt) */
function shaftAt(/** @type {number} */ x, /** @type {number} */ y) {
  const u = x - (y - HS) * SL;
  let b = 0;
  for (let i = 0; i < SH.length; i++) {
    const q = SH[i], d = y - HS;
    if (d > q.len) continue;
    const hw = q.hw * (1 + 0.9 * d / H), du = Math.abs(u - q.u);
    if (du > hw) continue;
    const along = 1 - d / q.len, edge = du > hw - 2 ? 0.5 : 1;
    b = Math.max(b, q.a * edge * (0.45 + 0.55 * along));
  }
  return b;
}
/** THE SEA SURFACE: three travelling waves (surface px per cycle across, along; cycles per loop, signed; phase). The
 *  surface band is their height seen from below; the caustic net on the floor is their crests focused onto the rock. */
const WAVES = [
  { kx: 1 / 21, kz: 1 / 17, n: 2, s: -1, ph: 0, amp: 1 },
  { kx: 1 / 13, kz: -1 / 23, n: 3, s: 1, ph: 1.3 / TAU, amp: 0.8 },
  { kx: 1 / 34, kz: 1 / 9, n: 1, s: 1, ph: 0.4 / TAU, amp: 0.6 },
];
const WC = new Float64Array(3);  // each wave's time term now (set by wavesAt)
function wavesAt(/** @type {number} */ t) { for (let i = 0; i < 3; i++) WC[i] = WAVES[i].s * cycle(t, T, WAVES[i].n) + WAVES[i].ph; }
const waveArg = (/** @type {number} */ i, /** @type {number} */ sx, /** @type {number} */ sz) => sx * WAVES[i].kx + sz * WAVES[i].kz + WC[i];
/** the surface's height at surface point (sx, sz) now */
const surfH = (/** @type {number} */ sx, /** @type {number} */ sz) => WAVES[0].amp * Math.sin(TAU * waveArg(0, sx, sz))
  + WAVES[1].amp * Math.sin(TAU * waveArg(1, sx, sz)) + WAVES[2].amp * Math.sin(TAU * waveArg(2, sx, sz));
/** caustic net 0..1 at floor px (x, y): light gathers under the crests of the same three waves, each crest bent by the
 *  next wave (uneven cells), the floor seen at a grazing angle (squashed in y) */
function causticAt(/** @type {number} */ x, /** @type {number} */ y) {
  const sx = x * 0.48, sz = y * 0.72;
  const a0 = waveArg(0, sx, sz), a1 = waveArg(1, sx, sz), a2 = waveArg(2, sx, sz);
  const m = Math.min(Math.abs(Math.sin(Math.PI * (a0 + 0.3 * Math.sin(TAU * a1)))),
    Math.abs(Math.sin(Math.PI * (a1 + 0.3 * Math.sin(TAU * a2)))), Math.abs(Math.sin(Math.PI * (a2 + 0.3 * Math.sin(TAU * a0)))));
  return m < 0.13 ? 1 : m < 0.26 ? 0.4 : 0;
}
const FLOOR_Y = Math.round(H * 0.845);
/** how much of the key reaches play / fore px at (x, y): depth falloff, shafts, and the caustic net on the floor */
function sunAt(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ t) {
  const depth = Math.min(1, Math.max(0, (y - HS) / (H - HS)));
  const base = 0.16 - 0.1 * depth;  // diffuse daylight: bright under the surface, dim on the floor
  let s = base + (1 - base) * shaftAt(x, y) * (1 - 0.35 * depth);
  if (y > FLOOR_Y - 6) s = Math.min(1, 0.1 + 0.9 * causticAt(x, y) * (0.6 + 0.4 * shaftAt(x, y)) + 0.25 * shaftAt(x, y));
  return s;
}

// ---------------------------------------------------------------- kelp: one painter, a new variation per column
const BLADE_MAT = { transl: 1, receive: 0.8 };
const STIPE_MAT = { transl: 0.3 };
const BLADDER_MAT = { transl: 0.7, gloss: 0.2 };
/**
 * A giant-kelp column: stipes from a holdfast to the surface, a gas bladder and a blade at each node, alternating
 * sides, blades lying flatter toward the canopy.
 * @param {any} pb @param {{ x: number, foot: number, top: number, seed: number, z: number, detail: number,
 *   ramp: number[], body: number, stipes: number, spread: number, lean: number, stipeW: number, step: number,
 *   blade: [number, number], bladeW: [number, number], flat?: boolean }} o
 */
function paintKelp(pb, o) {
  const rnd = makeRng(o.seed);
  const R = o.ramp, flat = o.flat;
  // holdfast: a low tangle at the foot
  const hf = shapeEdge(shapeBlob(o.x, o.foot - 2, o.spread * 0.4 + 2, 4, { amp: 0.3, lobes: 5, seed: o.seed }), { kind: 'chip', amp: 1, cell: 3, seed: o.seed });
  paintSurface(pb, hf, flat ? formFlat() : formRelief({ shape: hf, round: 3 }), { ramp: R, body: o.body - 2, pattern: patternOf('clumps', { cell: 3, seed: o.seed }), occ: 0, detail: o.detail }, { z: o.z + 0.006 });
  if (!flat && o.z < 0.5 && o.z > 0.3) {  // haptera (play plane only): root-like grips spreading from the holdfast over the rock
    for (let k = 0; k < 9; k++) {
      const dx = (k / 8 - 0.5) * (o.spread * 1.3 + 8) + (rnd() - 0.5) * 4, drop = 2 + rnd() * 4;
      const hp = shapeCurve([[o.x + dx * 0.2, o.foot - 5], [o.x + dx * 0.65, o.foot - 3 + drop * 0.3], [o.x + dx, o.foot + drop]], { width: (q) => (q < 0.6 ? 2 : 1) });
      paintSurface(pb, hp, formFlat(), { ramp: R, body: o.body - 1 - (k % 2), light: STIPE_MAT, occ: 0, detail: o.detail }, { z: o.z + 0.003 - 0.03 });
    }
  }
  const canopyDir = o.lean >= 0 ? 1 : -1;
  for (let s = 0; s < o.stipes; s++) {
    const x0 = o.x + (rnd() - 0.5) * o.spread * 0.4, x1 = o.x + o.lean + (rnd() - 0.5) * o.spread * 1.4;
    const top = o.top + rnd() * o.topJ, foot = o.foot - 2, amp = 2 + rnd() * 4, ph = rnd(), len = foot - top;
    const cdir = rnd() < 0.7 ? canopyDir : -canopyDir, cbend = (10 + rnd() * 16) * cdir;  // the crown bends over at the surface
    const P = (/** @type {number} */ t) => {
      const c = Math.max(0, (t - 0.86) / 0.14);
      return [x0 + (x1 - x0) * t * t + amp * Math.sin(TAU * (t * 1.15 + ph)) * t + cbend * c * c, foot - len * t + c * c * 3];
    };
    const pts = [];
    for (let k = 0; k <= 18; k++) pts.push(P(k / 18));
    paintSurface(pb, shapeCurve(pts, { width: o.stipeW }), formFlat(),
      { ramp: R, body: o.body - 1, light: STIPE_MAT, occ: 0, detail: o.detail }, { z: o.z + 0.004 });
    let side = rnd() < 0.5 ? -1 : 1;
    for (let d = o.step * (0.4 + rnd() * 0.8); d < len - 2; d += o.step * (0.6 + rnd() * 0.8)) {
      const t = d / len, [bx, by] = P(t);
      side = rnd() < 0.8 ? -side : side;
      const canopy = Math.max(0, (t - 0.82) / 0.18);
      // out from the node, then the buoyant blade turns back up; in the crown they stream along the surface
      const th0 = side * ((20 + rnd() * 35) * (1 - canopy) + (70 + rnd() * 25) * canopy) * Math.PI / 180;
      const th1 = th0 * (canopy > 0 ? 0.9 : rnd() * 0.3) + (rnd() - 0.5) * 0.3;
      const L = (o.blade[0] + rnd() * (o.blade[1] - o.blade[0])) * (1 + canopy * 0.5);
      const bw = o.bladeW[0] + rnd() * (o.bladeW[1] - o.bladeW[0]);
      const wv = (rnd() - 0.5) * 3, wph = rnd();
      const mid = [[bx, by]];
      let mx = bx, my = by;
      for (let k = 1; k <= 10; k++) {
        const q = k / 10, th = th0 + (th1 - th0) * Math.min(1, q * 1.4);
        mx += Math.sin(th) * L / 10; my -= Math.cos(th) * L / 10;
        const wob = wv * Math.sin(TAU * (q * 1.4 + wph)) * q;
        mid.push([mx + Math.cos(th) * wob, my + Math.sin(th) * wob]);
      }
      const wfun = (/** @type {number} */ q) => Math.max(1, bw * (q < 0.18 ? 0.3 + q / 0.18 * 0.7 : 1 - Math.pow((q - 0.18) / 0.82, 1.4) * 0.9));
      let blade = shapeCurve(mid, { width: wfun });
      if (!flat && o.detail > 0.6 && bw >= 4) blade = shapeEdge(blade, { kind: 'scallop', amp: 1, cell: 3, seed: o.seed + s * 31 + Math.round(d) });
      const zb = o.z + (rnd() < 0.5 ? -0.002 : 0.002);
      const body = o.body + (rnd() < 0.3 ? -1 : rnd() < 0.2 ? 1 : 0);
      paintSurface(pb, blade, flat ? formFlat() : formRelief({ shape: blade, round: Math.max(2, bw * 0.45) }),
        { ramp: R, body, pattern: patternOf('streaks', { along: 'v', seed: o.seed + s }), light: BLADE_MAT, occ: 0, detail: o.detail }, { z: zb });
      if (o.detail > 0.6) {  // the gas bladder at the node
        const bl = shapeEllipse(bx + Math.sin(th0) * 1.5, by - Math.cos(th0) * 1.5, o.bladder, o.bladder * 1.3);
        paintSurface(pb, bl, formRound({ of: 'sphere', box: [bl.x, bl.y, bl.w, bl.h], bands: 3 }),
          { ramp: R, body: o.body + 1, light: BLADDER_MAT, occ: 0 }, { z: zb - 0.003 });
      }
    }
  }
}

// the columns, per plane: [x share, foot share, seed, stipes]
const COLS = {
  bg3: [[0.05, 0.765, 31, 3], [0.25, 0.77, 35, 2], [0.36, 0.772, 32, 3], [0.55, 0.762, 33, 3], [0.67, 0.77, 36, 2], [0.86, 0.768, 34, 3]],
  bg2: [[0.1, 0.815, 21, 3], [0.45, 0.81, 22, 3], [0.74, 0.82, 23, 3]],
  bg1: [[0.02, 0.855, 11, 4], [0.43, 0.85, 12, 3], [0.86, 0.86, 13, 4]],
  surface: [[0.22, 0.875, 1, 6], [0.62, 0.928, 2, 6]],
  fore: [[0.94, 1.04, 5, 4]],
};
const KIT = {  // per plane: the column's build
  bg3: { body: 3, spread: 12, stipeW: 1, step: 11, blade: [7, 20], bladeW: [2, 4], bladder: 1, topJ: 30 },
  bg2: { body: 3, spread: 14, stipeW: 1, step: 14, blade: [10, 26], bladeW: [3, 5], bladder: 1.2, topJ: 24 },
  bg1: { body: 3, spread: 18, stipeW: 2, step: 16, blade: [18, 30], bladeW: [3, 5], bladder: 1.4, topJ: 20 },
  surface: { body: 4, spread: 22, stipeW: 2, step: 19, blade: [26, 44], bladeW: [4, 6], bladder: 1.7, topJ: 16 },
  fore: { body: 4, spread: 30, stipeW: 3, step: 26, blade: [48, 80], bladeW: [9, 13], bladder: 2.6, topJ: 0 },
};
/** @type {Record<string, number[][]>} the warp rects [x, y, w, h] per layer */
const WARPS = { bg3: [], bg2: [], bg1: [], surface: [], fore: [] };

// ---------------------------------------------------------------- the floor
/** @type {{ x: number, y: number, rx: number, ry: number, amp: number, lobes: number }[]} */
const BOULDERS = [
  { x: 0.13, y: 0.965, rx: 0.2, ry: 0.105, amp: 0.14, lobes: 4 },
  { x: 0.5, y: 0.985, rx: 0.19, ry: 0.07, amp: 0.2, lobes: 6 },
  { x: 0.86, y: 0.95, rx: 0.16, ry: 0.095, amp: 0.22, lobes: 3 },
  { x: 0.36, y: 0.995, rx: 0.07, ry: 0.035, amp: 0.25, lobes: 3 },
];
const URCHINS = [[0.085, 0.874, 8], [0.45, 0.913, 7], [0.8, 0.886, 8]];
const CRACK = [Math.round(W * 0.52), Math.round(H * 0.913)];

/** @param {any} ctx */
function paintSky(ctx) {
  const L = ctx.layers.sky;
  L.brush({ z: 1, occ: 0, emis: 0 });
  skyGradient(L, 0, 0, W, H, WATER, { seam: 5, warp: 6, curve: 1.25, seed: SEED,
    glow: { x: W * 0.3, y: HS, r: 150, ry: 210, steps: 2 } });
  L.rect(0, 0, W, HS, SURF[2]);  // repainted every frame
}

/** @param {any} pb @param {any} plane @param {number} yTop */
function paintFloorBand(pb, plane, yTop, seed, body) {
  // a skyline of cobbles and stones of many sizes over a bed: no ruled crest for the key to catch as a line
  const k = plane ? 0.6 + 0.4 * plane.detail : 1, rnd = makeRng(seed * 13 + 1);
  let ridge = shapeFn(0, yTop - 2, W, H - yTop + 2, (x, y) => (y >= yTop + 3 + 2 * Math.sin(x / 29 + seed) ? 1 : 0));
  for (let x = -6; x < W + 6; x += (4 + rnd() * 9) * k) {
    const r = (2 + rnd() * rnd() * 9) * k;
    ridge = shapeOp(ridge, shapeBlob(x, yTop + 3 - r * 0.4 + rnd() * 3, r * (1 + rnd() * 0.6), r * 0.8, { amp: 0.25, lobes: 3, seed: seed * 7 + Math.round(x) }), 'or');
  }
  paintSurface(pb, ridge, formRelief({ shape: ridge, round: 5, bumps: [[0.12, 2.5], [0.28, 1]], seed }),
    { ramp: ROCK, body, pattern: patternOf('clumps', { cell: 7, seed }), occ: 0, detail: plane?.detail ?? 1 }, { z: (plane?.z ?? 0.5) + 0.01 });
}

/** @param {any} pb */
function paintRocks(pb) {
  // the rubble floor between the boulders: behind them, at the back of the play band
  // (the floor between the boulders is bg1's cobble band: a play-plane band would take the rim as a ruled line)
  for (let i = 0; i < BOULDERS.length; i++) {
    const b = BOULDERS[i], cx = W * b.x, cy = H * b.y, rx = W * b.rx, ry = H * b.ry;
    const z = 0.46 - i * 0.004;
    const sh = shapeEdge(shapeBlob(cx, cy, rx, ry, { amp: b.amp, lobes: b.lobes, seed: 40 + i }), { kind: 'chip', amp: 2, cell: 5, seed: 41 + i });
    paintSurface(pb, sh, formRelief({ shape: sh, round: 9, bumps: [[0.09, 3], [0.22, 1.2]], seed: 42 + i }),
      { ramp: ROCK, body: 5, pattern: patternSum(patternOf('cells', { cell: 15, cracks: 0.35, seed: 43 + i }), patternOf('grain', { seed: 44 + i })),
        wear: 0.25, occ: OCC_CAST }, { z });
    // coralline crust: lumps along the crest, clipped to the rock, thick in places and gone in others
    const crnd = makeRng(45 + i), tops = [];
    for (let x = sh.x; x < sh.x + sh.w; x++) for (let y = sh.y; y < sh.y + sh.h; y++) if (sh.m[(y - sh.y) * sh.w + x - sh.x]) { tops.push([x, y]); break; }
    let crust = null;
    for (let k = 0; k < tops.length; k += 2 + Math.floor(crnd() * 4)) {
      if (crnd() < 0.22) { k += 5; continue; }
      const [tx, ty] = tops[k], lump = shapeBlob(tx, ty + 1 + crnd() * 3, 2.5 + crnd() * 4, 1.8 + crnd() * 3, { amp: 0.3, lobes: 3, seed: 50 + k + i * 97 });
      crust = crust ? shapeOp(crust, lump, 'or') : lump;
    }
    if (crust) {
      crust = shapeOp(crust, sh, 'and');
      paintSurface(pb, crust, formRelief({ shape: crust, round: 2 }),
        { ramp: CORAL, body: 2, pattern: patternOf('clumps', { cell: 3, seed: 46 + i }), occ: OCC_CAST }, { z: z - 0.004 });
    }
    // tufts of jointed coralline standing on the crest
    const rnd = makeRng(47 + i);
    for (let k = 0; k < 7; k++) {
      const tx = cx - rx * 0.8 + rnd() * rx * 1.6;
      let ty = -1;
      for (let y = sh.y; y < sh.y + sh.h; y++) if (sh.m[(y - sh.y) * sh.w + Math.round(tx) - sh.x]) { ty = y; break; }
      if (ty < 0) continue;
      const tuft = shapeBlob(tx, ty - 2, 2 + rnd() * 1.5, 2.5 + rnd() * 1.5, { amp: 0.35, lobes: 3, seed: 48 + k + i * 9 });
      paintSurface(pb, tuft, formRound({ of: 'dome', box: [tuft.x, tuft.y, tuft.w, tuft.h], bands: 3 }),
        { ramp: CORAL, body: 3, occ: 0 }, { z: z - 0.006 });
    }
  }
  // the crack the bubbles leave from
  pb.brush({ z: 0.44, occ: 0, emis: 0 });
  paintSurface(pb, shapePoly([CRACK[0] - 1, CRACK[1] - 1, CRACK[0] + 2, CRACK[1], CRACK[0] + 1, CRACK[1] + 6, CRACK[0] - 2, CRACK[1] + 4]), formFlat(),
    { ramp: ROCK, body: 0, occ: 0 }, { z: 0.445, ztest: false });
  // urchins: a ball of spines, glossy
  for (const [ux, uy, r] of URCHINS) {
    const cx = W * ux, cy = H * uy, pts = [], n = 22, rnd = makeRng(Math.round(cx));
    for (let k = 0; k < n; k++) {  // a dark test bristling with long spines: it reads by its silhouette against the crust
      const a = (k / n) * TAU, rr = k % 2 ? r * 0.48 : r + (rnd() - 0.3) * 2;
      pts.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.85);
    }
    const sp = shapePoly(pts);
    paintSurface(pb, sp, formRound({ of: 'sphere', box: [sp.x, sp.y, sp.w, sp.h], bands: 3, tilt: [0.7, -0.4] }),
      { ramp: URCHIN, body: 2, light: { gloss: 0.45 }, occ: 0 }, { z: 0.405 });
  }
}

/** the near rock in the lower-left corner: a dark framing mass in two or three tones, lit only by the caustics */
function paintForeRock(/** @type {any} */ pb) {
  const sh = shapeEdge(shapeOp(shapeBlob(W * 0.03, H * 1.0, W * 0.2, H * 0.075, { amp: 0.2, lobes: 4, seed: 61 }),
    shapeBlob(W * 0.2, H * 1.01, W * 0.09, H * 0.035, { amp: 0.25, lobes: 3, seed: 62 }), 'or'), { kind: 'chip', amp: 2, cell: 6, seed: 63 });
  paintSurface(pb, sh, formRelief({ shape: sh, round: 8, bumps: [[0.1, 3], [0.24, 1.2]], seed: 64 }),
    { ramp: ROCK, body: 3, pattern: patternOf('clumps', { cell: 11, seed: 65 }), occ: OCC_CAST, detail: 1 }, { z: 0.23 });
  const rim = shapeOp(sh, shapeMove(sh, 0, 3), 'sub');
  const rnd = makeRng(66);
  let crust = null;
  for (let k = 0; k < 6; k++) {
    const x = W * (0.0 + rnd() * 0.26), lump = shapeBlob(x, H * 0.93 + rnd() * H * 0.04, 3 + rnd() * 4, 2 + rnd() * 2, { amp: 0.3, lobes: 3, seed: 67 + k });
    crust = crust ? shapeOp(crust, lump, 'or') : lump;
  }
  if (crust) {
    crust = shapeOp(shapeOp(crust, sh, 'and'), shapeOp(rim, shapeMove(rim, 0, 3), 'or'), 'and');
    paintSurface(pb, crust, formRelief({ shape: crust, round: 2 }), { ramp: CORAL, body: 2, pattern: patternOf('clumps', { cell: 4, seed: 68 }), occ: OCC_CAST }, { z: 0.226 });
  }
}

/** the two play columns lean toward each other: a nave */
const LEAN = /** @type {Record<number, number>} */ ({ 1: 14, 2: -12 });

/** @param {any} ctx @param {string} name */
function paintKelpPlane(ctx, name) {
  const pb = ctx.layers[name], plane = stack.planes.find((p) => p.name === name);
  const kit = /** @type {any} */ (KIT)[name], z = name === PLAY ? 0.44 : name === 'fore' ? 0.22 : /** @type {any} */ (plane).z;
  for (const [xs, fs, seed, stipes] of /** @type {any} */ (COLS)[name]) {
    const x = W * xs, foot = H * fs;
    const top = name === 'fore' ? -12 : name === PLAY || name === 'bg1' ? 2 : HS - 4;
    paintKelp(pb, { ...kit, x, foot, top, seed, z, detail: plane ? plane.detail : 1, ramp: KELP, stipes, lean: LEAN[seed] ?? (hash2(seed, 1) - 0.5) * 20 });
    const reach = kit.spread + kit.blade[1] * 1.3 + 6;
    WARPS[/** @type {keyof typeof WARPS} */ (name)].push([Math.max(0, Math.round(x - reach)), 0, 0, Math.min(H, Math.round(foot) - 4), Math.min(W, Math.round(x + reach))]);
  }
}

// ---------------------------------------------------------------- per-frame: the surface band, the darkness map
const DARK = new Uint8Array(W * H);
/** the underside of the sea surface: rows converge to the band's lower edge (far), a bright window near the sun */
function paintSurfaceBand(/** @type {any} */ sky, /** @type {number} */ t) {
  const A = sky.albedo;
  wavesAt(t);
  for (let y = 0; y < HS; y++) {
    const d = (y + 1) / HS;  // 0 overhead (top) … 1 far (the band's lower edge)
    const sz = 9 / (1.12 - d);  // surface distance: grows toward the lower edge
    const sxk = 1 / (0.5 + sz * 0.12);
    for (let x = 0; x < W; x++) {
      const sx = (x - W * 0.32) * sxk;
      const h = surfH(sx, sz);
      const sun = Math.exp(-((x - W * 0.3) ** 2) / (2 * 70 * 70)) * (1 - d * 0.55);
      let v = 1.7 + h * 0.8 * (1 - 0.45 * d) + sun * 1.5 - d * 0.5;
      const k = Math.max(0, Math.min(4, Math.round(v)));
      const c = SURF[k], i = (y * W + x) * 4;
      A[i] = (c >> 16) & 255; A[i + 1] = (c >> 8) & 255; A[i + 2] = c & 255;
    }
  }
}
function fillDark(/** @type {number} */ t) {
  wavesAt(heldT(t, NET_F));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) DARK[y * W + x] = Math.round(255 * (1 - Math.min(1, sunAt(x, y, t))));
}

// ---------------------------------------------------------------- per-frame: fish, bubbles, plankton
const NF = 40;
const FISHES = Array.from({ length: NF }, (_, i) => {
  const a = hash2(i, 3, SEED) * TAU, r = Math.sqrt(hash2(i, 4, SEED));
  return { dx: Math.cos(a) * r * 32, dy: Math.sin(a) * r * 11, lag: 0, ph: hash2(i, 5, SEED) };
});
for (const f of FISHES) f.lag = -f.dx * 0.006;  // the front of the school turns first
const SCHOOL = { x: W * 0.46, y: H * 0.5, ax: W * 0.27, ay: H * 0.04 };
const FISH_Z = 0.62;
const FBOX = [0, 0, 0, 0];  // the school's box as last drawn
const S_FISH = makeStyle({ z: FISH_Z, occ: 0, emis: 0, emisGI: null, outline: null, shade: 'flat', mat: materialId({ unlit: true }) });
const BUBBLES = loopParticles({ count: 7, life: 4, T, seed: 5 });
const NP = 18;
const PLANKTON = Array.from({ length: NP }, (_, i) => ({ x: 12 + hash2(i, 8, SEED) * (W - 24), y: HS + 30 + hash2(i, 9, SEED) * (H * 0.72), r: 3 + hash2(i, 10, SEED) * 5, ph: hash2(i, 11, SEED), big: i % 4 === 0 }));

/** @param {any} r @param {number} t */
function drawFish(r, t) {
  r.batch.style(S_FISH);
  FBOX[0] = FBOX[1] = 1e9; FBOX[2] = FBOX[3] = -1e9;
  for (const f of FISHES) {
    const tt = t + f.lag, u = cycle(tt, T, 1);
    const cx = SCHOOL.x + SCHOOL.ax * Math.sin(TAU * u), cy = SCHOOL.y + SCHOOL.ay * Math.sin(2 * TAU * u + 0.6);
    const vx = Math.cos(TAU * u);  // the school's heading, -1..1
    const sx = cx + f.dx * (0.6 + 0.4 * Math.abs(vx)), sy = cy + f.dy;  // the school rides the same surge as the kelp
    const x = Math.round(sx + 4 * surge(sx, sy, t, 0.1) + wave(t, T, 4, f.ph)), y = Math.round(sy + 0.6 * wave(t, T, 3, f.ph + 0.3));
    const dir = vx >= 0 ? 1 : -1, turning = Math.abs(vx) < 0.22;
    FBOX[0] = Math.min(FBOX[0], x - 1); FBOX[1] = Math.min(FBOX[1], y); FBOX[2] = Math.max(FBOX[2], x + 6); FBOX[3] = Math.max(FBOX[3], y + 2);
    if (turning) {  // flank to the viewer: short, bright
      r.batch.rect(x, y, 3, 2, FISH[3]);
      r.batch.pixel(x + 1, y, FISH[4]);
    } else {
      r.batch.rect(x, y, 5, 1, FISH[0]);  // the dark back (countershading: darkest on top)
      r.batch.rect(x, y + 1, 5, 1, FISH[2]);  // silver belly
      r.batch.pixel(dir > 0 ? x - 1 : x + 5, y, FISH[1]);  // tail
      r.batch.pixel(dir > 0 ? x + 3 : x + 1, y + 1, FISH[3]);  // the flank catches the light
      r.batch.pixel(dir > 0 ? x + 4 : x, y + 1, FISH[4]);  // the head
    }
  }
}

/** @param {any} r @param {number} t */
function drawBubbles(r, t) {
  r.fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0.41 });
  BUBBLES.each(t, (i, age, r1) => {
    const y = CRACK[1] - 2 - age * 175;  // the column wobbles, and leans with the surge as it rises
    const x = CRACK[0] + Math.round(1.5 * Math.sin(TAU * (age * 2 + r1)) + (r1 - 0.5) * 3 + 5 * age * surge(CRACK[0], y, t, 0.06));
    if (y < HS + 20) return;
    const big = age > 0.35 ? 1 : 0;
    r.fx.rect(x, Math.round(y), 2 + big, 2 + big, BUBBLE[0], 0.85);
    r.fx.pixel(x, Math.round(y), BUBBLE[1], 0.9);
  });
}

/** @param {any} r @param {number} t */
function drawPlankton(r, t) {
  r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0.43 });
  for (const p of PLANKTON) {
    const x = Math.round(p.x + p.r * Math.sin(TAU * (cycle(t, T, 1) + p.ph))), y = Math.round(p.y + p.r * 0.6 * Math.cos(TAU * (cycle(t, T, 1) + p.ph)) - 2 * wave(t, T, 2, p.ph));
    const a = 0.12 + 0.35 * shaftAt(x, y);
    r.fx.rect(x, y, p.big ? 2 : 1, 1, BEAM, a);
  }
}

/** the shafts in the water: nested bands along the light, brightest at the surface; behind the play plane */
function drawShafts(/** @type {any} */ r) {
  r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0.6 });
  for (const q of SH) {
    const x0 = q.u, y0 = HS;
    for (const k of q.reach) {
      const a = 0.05, L = q.len * k, x1 = x0 + L * SL, y1 = y0 + L;
      r.fx.band(x0, y0, x1, y1, q.hw * 2, q.hw * 2 * (1 + 0.9 * L / H), BEAM, a * q.a);
    }
  }
}

/** the caustic net on the nearest far floor (bg1's cobbles, between and behind the boulders): the darkness map does not
 *  reach that plane, so the net's brightest lines are added there as light (after fillDark: WAVES hold the net's time) */
const NET_Y0 = Math.round(H * 0.85), NET_Y1 = Math.round(H * 0.985);
function drawFloorNet(/** @type {any} */ r) {
  r.fx.style({ blend: 'add', lit: false, gain: 1, z: 0.665 });
  for (let y = NET_Y0; y < NET_Y1; y++) for (let x = 0; x < W; x++) if (causticAt(x * 1.1, y * 1.3) === 1) r.fx.pixel(x, y, BEAM, 0.13);  // farther: a little finer
}

/** where the three long shafts land on the floor: a soft, flat pool each (no core), moving with its shaft */
const LAND_COL = hexToLinear(0xffe0a8);
const LANDS = [0, 1, 3].map((i) => ({ i, x: 0, y: FLOOR_Y + 2, color: LAND_COL, intensity: 0.8, radius: 52, kind: 'point', soft: true, aspect: 0.45, gi: 0.15, name: `landing${i}` }));
function landing(/** @type {any} */ r) {
  for (const l of LANDS) {
    const q = SH[l.i];
    l.x = Math.round(q.u + (l.y - HS) * SL);
    l.intensity = 0.8 * q.a;
    r.addLight(l);
  }
}

// ---------------------------------------------------------------- the swell
/** one swell for every plane: a travelling wave up the stalks, later on the farther planes */
const surge = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ t, /** @type {number} */ lag) => {
  const u = t / T;
  return 0.75 * Math.sin(TAU * (u - (H - y) / 900 - x / 1400 - lag)) + 0.25 * Math.sin(TAU * (2 * u - (H - y) / 500 - lag * 1.5) + 0.8);
};
const swell = (/** @type {number} */ lag, /** @type {number} */ amp) => fieldOf((x, y, t, out) => { out[0] = amp * surge(x, y, t, lag); out[1] = 0; }, { hz: 5 });
const SWAY = { fore: [0, 6], surface: [0.06, 5], bg1: [0.12, 3], bg2: [0.18, 2], bg3: [0.24, 1] };

/** @type {any} */ let LIFE = null;
/** @type {any} */ let BAKED = null;
function createMovers(/** @type {any} */ baked, /** @type {any} */ events) {
  const life = createLife({ events, view: [W, H], seed: SEED, loop: T, layers: stack });
  for (const name of /** @type {(keyof typeof WARPS)[]} */ (['bg3', 'bg2', 'bg1', 'surface', 'fore'])) {
    const [lag, amp] = SWAY[name], field = life.add(swell(lag, amp)), layer = baked.buffers[name];
    const plane = stack.planes.find((p) => p.name === name);
    if (!layer) continue;
    // the columns of one layer share its px: split the layer at the midpoints between them so no two warps lift a px
    const cols = WARPS[name].slice().sort((p, q) => (p[0] + p[4]) - (q[0] + q[4]));
    for (let c = 0; c < cols.length; c++) {
      const cx = (cols[c][0] + cols[c][4]) / 2, pcx = c > 0 ? (cols[c - 1][0] + cols[c - 1][4]) / 2 : -1e9, ncx = c < cols.length - 1 ? (cols[c + 1][0] + cols[c + 1][4]) / 2 : 1e9;
      cols[c] = [Math.max(cols[c][0], Math.ceil((pcx + cx) / 2)), cols[c][1], 0, cols[c][3], Math.min(cols[c][4], Math.ceil((cx + ncx) / 2))];
    }
    for (const [x0, y0, , y1, x1] of cols) {
      life.add(createWarp({ layer, name, x: x0, y: y0, w: x1 - x0, h: y1 - y0, field, pin: 'bottom', amp, bend: 1.3, hz: HOLD,
        ...(plane ? { plane } : {}) }));
    }
  }
  return life;
}

/** @param {any} app */
const scene = (app) => {
  let tick = 0;
  const step = (/** @type {number} */ dt) => { if (dt > 0) tick++; LIFE.update(dt, scene.camera); };
  const scene = {
    camera: { x: 0, y: 0 },
    enter() {
      BAKED = bakeScene({ layers: stack.layers.map((l) => (l.name === 'fore' ? { ...l, z: 0.22 } : l)), view: [W, H], size: [W, H], seed: SEED, stages: [
        { name: 'sky', paint: paintSky },
        { name: 'bg3', paint(ctx) { paintFloorBand(ctx.layers.bg3, P3, Math.round(H * 0.758), 7, 3); paintKelpPlane(ctx, 'bg3'); } },
        { name: 'bg2', paint(ctx) { paintFloorBand(ctx.layers.bg2, P2, Math.round(H * 0.81), 8, 3); paintKelpPlane(ctx, 'bg2'); } },
        { name: 'bg1', paint(ctx) { paintFloorBand(ctx.layers.bg1, P1, Math.round(H * 0.85), 9, 3); paintKelpPlane(ctx, 'bg1'); } },
        { name: 'play', paint(ctx) { paintRocks(ctx.layers[PLAY]); paintKelpPlane(ctx, PLAY); bakeOcclusion(ctx.layers[PLAY], { reach: 3 }); } },
        { name: 'fore', paint(ctx) { paintKelpPlane(ctx, 'fore'); paintForeRock(ctx.layers.fore); } },
      ] });
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('kelp');
      app.setLayers(BAKED);
      LIFE = createMovers(BAKED, app.events);
      step(0);
    },
    update() { step(STEP); },
    /** @param {number} t */
    time(t) { LIFE.reset(); tick = 0; for (let i = 0, n = Math.round(t / STEP); i < n; i++) step(STEP); step(0); },
    /** @param {any} r */
    render(r) {
      const t = r.time, th = heldT(t, 1);  // plankton drift: held 0.2 s steps, a frame after the sway
      shaftsAt(t);
      paintSurfaceBand(BAKED.buffers.sky, t);
      app.renderer.updateLayerRect('sky', 0, 0, W, HS);
      fillDark(t);
      app.renderer.setDarkMap(W, H, DARK, { x: 0, y: 0, tile: 1 });
      LIFE.draw(r.batch, 0, r.camera);
      LIFE.draw(r.batch, 1);
      drawShafts(r);
      drawFloorNet(r);
      drawFish(r, t);
      drawBubbles(r, t);
      drawPlankton(r, th);
      LIFE.lights(r);
      landing(r);
    },
    inspect: () => ({ warnings: [...LIFE.warnings], loop: T, palette: BUDGET.count, life: { ...LIFE.stats } }),
    boxes: () => [{ name: 'fish-school', x: FBOX[0], y: FBOX[1], w: FBOX[2] - FBOX[0], h: FBOX[3] - FBOX[1] }],
  };
  return scene;
};

const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H,
  seed: SEED, rendererOptions: { depth: stack.depth }, scenes: { main: scene }, initial: 'main' });
const px = /** @type {any} */ (globalThis).__px;
if (px) { px.life = () => (LIFE ? LIFE.stats : null); px.lights = () => LANDS.map((l) => ({ ...l })); }
app.start();
