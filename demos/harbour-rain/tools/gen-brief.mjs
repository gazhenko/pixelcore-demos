// Writes brief.json for "Harbour in the Rain" (words only): the composition as shares of the frame.
// node tools/gen-brief.mjs > brief.json ; then refkit plan --brief brief.json --out plan.json
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

const R = {
  sky: [0x0a0b18, 0x12142a, 0x1c1e3c, 0x272950, 0x33345e, 0x3e3e68, 0x4a4872],
  stone: [0x16181f, 0x262a34, 0x393e4b, 0x4f5464, 0x686c7c, 0x858796],
  cobble: [0x1b1c22, 0x2d2f38, 0x434654, 0x5c5f6e, 0x777a88],
  plGrey: [0x24262e, 0x3e414c, 0x5c606c, 0x7e818c, 0xa2a4ac],
  plOchre: [0x2a241c, 0x4a3f30, 0x6c5c46, 0x907c5e, 0xb29c7a],
  plRose: [0x2a2026, 0x48363c, 0x6a5258, 0x8e7076, 0xb09296],
  slate: [0x0f1119, 0x1a1d29, 0x272b3a, 0x373c4e, 0x4a5064],
  wood: [0x160f0b, 0x2a1d15, 0x44301f, 0x624730, 0x846446],
  red: [0x260d10, 0x45181a, 0x6a2824, 0x8e3e32],
  teal: [0x0c1c22, 0x173238, 0x254a50, 0x386668],
  white: [0x2e3038, 0x50525c, 0x7a7c86, 0xa4a6ae],
  iron: [0x0b0c10, 0x191b22, 0x2a2d36, 0x3e424c],
  glass: [0x0d0f17, 0x161a26, 0x222838],
  warm: [0x6a3410, 0xb2621e, 0xe8983e, 0xffc674, 0xffe8b8],
  cool: [0x7884aa, 0xaebcdc, 0xdde6f8, 0xf6f9ff],
  head: [0x111318, 0x1a1d26, 0x262a36, 0x343a4a],
  fore: [0x0a090c, 0x16131a, 0x241f26, 0x342c30, 0x4a3e3c],
};

const shapes = [], regions = [];
const S = (o) => (shapes.push(o), o);
const r3 = (v) => Math.round(v * 10000) / 10000;
const P = (pts) => pts.map(([x, y]) => [r3(x), r3(y)]);

// sky
S({ id: 'sky', plane: 'sky', box: [0, 0, 1, 0.548], tone: hex(R.sky[3]), ramp: 'sky' });

// far: headland, breakwater, lighthouse
S({ id: 'headland', plane: 'far', outline: P([[0.26, 0.548], [0.30, 0.49], [0.38, 0.46], [0.47, 0.44], [0.56, 0.435], [0.63, 0.425], [0.70, 0.41], [0.74, 0.415], [0.80, 0.4], [0.86, 0.385], [0.93, 0.36], [1.0, 0.35], [1.0, 0.548]]),
  form: 'relief', ramp: 'head', body: 2, pattern: { kind: 'clumps', cell: 0.04 }, _form: { facet: { cell: 0.06 } } });
S({ id: 'breakwater', plane: 'far', box: [0.5, 0.522, 0.5, 0.026], ramp: 'stone', body: 3, form: { kind: 'plane', pitch: 25 }, pattern: { kind: 'courses', cell: 0.022 }, _form: { facet: { cell: 0.03 } } });
S({ id: 'lh_tower', plane: 'far', outline: P([[0.848, 0.524], [0.854, 0.262], [0.876, 0.262], [0.882, 0.524]]), ramp: 'white', body: 3, form: { kind: 'round', of: 'cylinder', bands: 4 }, pattern: { kind: 'grain', cell: 0.03 } });
S({ id: 'lh_band', plane: 'far', outline: P([[0.85, 0.40], [0.88, 0.40], [0.8808, 0.43], [0.8492, 0.43]]), ramp: 'red', body: 3, form: { kind: 'round', of: 'cylinder', bands: 4 } });
S({ id: 'lh_gallery', plane: 'far', box: [0.849, 0.256, 0.032, 0.008], ramp: 'iron', body: 2, form: 'flat' });
S({ id: 'lh_lamp', plane: 'far', box: [0.8565, 0.227, 0.017, 0.029], ramp: 'cool', body: 2, role: 'light', emis: 120 });
S({ id: 'lh_cap', plane: 'far', outline: P([[0.852, 0.228], [0.865, 0.206], [0.878, 0.228]]), ramp: 'iron', body: 2, form: { kind: 'round', of: 'cone' } });

// mid: the houses
const W = [0.08, 0.092, 0.068, 0.088, 0.074, 0.084, 0.07, 0.086];
const TOP = [0.23, 0.16, 0.27, 0.19, 0.25, 0.14, 0.24, 0.2];
const ROOF = ['eave', 'gable', 'eave', 'gable', 'eave', 'eave', 'gable', 'gable'];
const MAT = [['plGrey', 'courses', 0.028], ['plOchre', 'grain', 0.03], ['plRose', 'grain', 0.03], ['plGrey', 'boards', 0.016], ['plOchre', 'courses', 0.026], ['plGrey', 'grain', 0.03], ['plRose', 'courses', 0.028], ['plOchre', 'boards', 0.016]];
const LEAN = [0.007, -0.009, 0.011, -0.006, 0.009, -0.011, 0.008, -0.007];
const YAW = [30, -26, 34, -28, 24, -32, 28, -22];
const LIT = new Set(['h1r1a', 'h2r0b', 'h4r2a', 'h5r3b', 'h6r1a', 'h0r0b', 'h7r2b']);
const FOOT = 0.482;
let x = -0.006;
const lamps = [];
for (let i = 0; i < 8; i++) {
  const w = W[i], x0 = x, x1 = x + w, yt = TOP[i], ln = LEAN[i], [ramp, pat, cell] = MAT[i];
  const pattern = pat === 'boards' ? { kind: 'boards', cell, along: 'u' } : { kind: pat, cell };
  const form = { kind: 'plane', yaw: YAW[i] };
  if (ROOF[i] === 'gable') {
    const gh = 0.075 + rnd() * 0.02, xm = (x0 + x1) / 2 + ln;
    S({ id: `h${i}`, plane: 'mid', group: 'house', outline: P([[x0, FOOT], [x0 + ln, yt], [xm, yt - gh], [x1 + ln, yt], [x1, FOOT]]), ramp, body: 2, form, pattern });
    // the roof's two verges: slate strips along the slopes
    const t = 0.014;
    S({ id: `h${i}_roofL`, plane: 'mid', group: 'roof', outline: P([[x0 + ln - 0.006, yt + 0.004], [xm, yt - gh - 0.006], [xm, yt - gh - 0.006 + t], [x0 + ln + 0.004, yt + 0.004 + t * 0.4]]), ramp: 'slate', body: 2, form: { kind: 'plane', yaw: 30, pitch: 30 }, pattern: { kind: 'scales', cell: 0.016 } });
    S({ id: `h${i}_roofR`, plane: 'mid', group: 'roof', outline: P([[xm, yt - gh - 0.006], [x1 + ln + 0.006, yt + 0.004], [x1 + ln - 0.004, yt + 0.004 + t * 0.4], [xm, yt - gh - 0.006 + t]]), ramp: 'slate', body: 2, form: { kind: 'plane', yaw: -30, pitch: 30 }, pattern: { kind: 'scales', cell: 0.016 } });
    // a chimney on one slope
    const cx = i % 2 ? x0 + w * 0.22 + ln : x1 - w * 0.3 + ln;
    S({ id: `h${i}_chim`, plane: 'mid', group: 'chimney', box: [cx, yt - gh * 0.55 - 0.05, 0.013, 0.055], ramp: 'stone', body: 2, form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'courses', cell: 0.014 } });
    S({ id: `h${i}_pot`, plane: 'mid', group: 'chimney', box: [cx + 0.003, yt - gh * 0.55 - 0.058, 0.007, 0.01], ramp: 'red', body: 2, form: { kind: 'round', of: 'cylinder' } });
  } else {
    const rh = 0.06 + rnd() * 0.03;
    S({ id: `h${i}`, plane: 'mid', group: 'house', outline: P([[x0, FOOT], [x0 + ln, yt], [x1 + ln, yt], [x1, FOOT]]), ramp, body: 2, form, pattern });
    S({ id: `h${i}_roof`, plane: 'mid', group: 'roof', outline: P([[x0 + ln - 0.005, yt + 0.003], [x1 + ln + 0.005, yt + 0.003], [x1 + ln + 0.001, yt - rh], [x0 + ln + 0.002, yt - rh]]), ramp: 'slate', body: 2, form: { kind: 'plane', pitch: 50 }, pattern: { kind: 'scales', cell: 0.018 } });
    const cx = i % 2 ? x0 + w * 0.15 + ln : x1 - w * 0.28 + ln, ch = 0.04 + rnd() * 0.02;
    S({ id: `h${i}_chim`, plane: 'mid', group: 'chimney', box: [cx, yt - rh - ch + 0.012, 0.014, ch], ramp: 'stone', body: 2, form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'courses', cell: 0.014 } });
    S({ id: `h${i}_pot`, plane: 'mid', group: 'chimney', box: [cx + 0.0035, yt - rh - ch + 0.004, 0.007, 0.01], ramp: 'red', body: 2, form: { kind: 'round', of: 'cylinder' } });
    if (i === 4) { // a dormer
      const dx = x0 + w * 0.3 + ln;
      S({ id: `h${i}_dormer`, plane: 'mid', group: 'roof', box: [dx, yt - rh * 0.75, 0.03, rh * 0.62], ramp: 'plGrey', body: 2, form: { kind: 'plane', yaw: 8 }, pattern: { kind: 'boards', cell: 0.012, along: 'u' } });
      S({ id: `h${i}_dwin`, plane: 'mid', group: 'window', box: [dx + 0.009, yt - rh * 0.62, 0.012, 0.028], ramp: 'glass', body: 1, light: { gloss: 0.4 } });
    }
  }
  // windows: rows from the foot up; ground floor holds the door
  const rows = Math.floor((FOOT - yt - 0.02) / 0.068);
  const per = w > 0.087 ? 3 : 2, ww = [0.0125, 0.0105, 0.0145, 0.011, 0.0135, 0.0115, 0.0125, 0.012][i], wh = [0.03, 0.036, 0.026, 0.033, 0.028, 0.038, 0.031, 0.034][i];
  for (let r = 0; r < rows; r++) {
    const wy = FOOT - 0.06 - r * 0.068 - (r === 0 ? 0 : 0.004);
    const shift = ln * (FOOT - wy) / (FOOT - yt);
    for (let k = 0; k < per; k++) {
      const name = `h${i}r${r}${'abc'[k]}`;
      if (r === 0 && k === 0) { // the door
        S({ id: `h${i}_door`, plane: 'mid', group: 'door', box: [r3(x0 + w * 0.14 + shift), r3(FOOT - 0.05), 0.016, 0.05], ramp: 'wood', body: 1, form: 'flat', pattern: { kind: 'boards', cell: 0.008, along: 'v' } });
        continue;
      }
      const top = r === rows - 1 && rows > 2, shop = r === 0 && (i === 2 || i === 5);
      const w2 = shop ? ww * 2.1 : top ? ww * 0.85 : ww, h2 = shop ? wh * 0.9 : top ? wh * 0.75 : wh;
      const wx = x0 + (w * (k + 0.5)) / per - w2 / 2 + shift;
      const lit = LIT.has(name);
      S({ id: name, plane: 'mid', group: 'window', box: [r3(wx), r3(wy - h2), r3(w2), r3(h2)], ramp: lit ? 'warm' : 'glass', body: lit ? 2 : 1, ...(lit ? { role: 'light', emis: 100 } : { light: { gloss: 0.4 } }) });
      if (lit) lamps.push({ x: r3(wx + w2 / 2), y: r3(wy - h2 / 2), plane: 'mid', color: '#ffa850', radius: 0.08 });
    }
  }
  x = x1;
}

// play: the quay, lamppost, bollards, props, boats
S({ id: 'quay_top', plane: 'play', box: [0, 0.48, 0.672, 0.042], ramp: 'cobble', body: 2, form: { kind: 'plane', pitch: 68 }, pattern: { kind: 'tiles', cell: 0.02 }, light: { gloss: 0.6 }, cast: 'none' });
S({ id: 'quay_wall', plane: 'play', box: [0, 0.52, 0.672, 0.082], ramp: 'stone', body: 3, form: { kind: 'flat' }, pattern: { kind: 'courses', cell: 0.03, jitter: 0.4, tall: 0.3 }, light: { gloss: 0.45 }, cast: 'none', _mat: { wear: 0.3, vary: 0.5 } });
S({ id: 'quay_end', plane: 'play', box: [0.672, 0.482, 0.012, 0.122], ramp: 'stone', body: 1, form: { kind: 'plane', yaw: -60 }, pattern: { kind: 'courses', cell: 0.04 }, cast: 'none' });
S({ id: 'lamp_post', plane: 'play', box: [0.4655, 0.3, 0.005, 0.182], ramp: 'iron', body: 2, form: { kind: 'round', of: 'cylinder' }, cast: 'none' });
S({ id: 'lamp_base', plane: 'play', box: [0.4615, 0.462, 0.013, 0.02], ramp: 'iron', body: 2, form: { kind: 'round', of: 'cylinder' }, cast: 'none' });
S({ id: 'lamp_arm', plane: 'play', box: [0.462, 0.3, 0.012, 0.006], ramp: 'iron', body: 2, form: 'flat', cast: 'none' });
S({ id: 'lantern', plane: 'play', box: [0.4605, 0.265, 0.015, 0.034], ramp: 'warm', body: 3, role: 'light', emis: 110 });
S({ id: 'lantern_cap', plane: 'play', outline: P([[0.456, 0.267], [0.468, 0.25], [0.48, 0.267]]), ramp: 'iron', body: 2, form: { kind: 'round', of: 'cone' }, cast: 'none' });
S({ id: 'bollard1', plane: 'play', group: 'bollard', box: [0.112, 0.468, 0.013, 0.022], ramp: 'iron', body: 2, form: { kind: 'round', of: 'cylinder' } });
S({ id: 'bollard2', plane: 'play', group: 'bollard', box: [0.352, 0.47, 0.012, 0.02], ramp: 'iron', body: 2, form: { kind: 'round', of: 'cylinder' } });
S({ id: 'barrel', plane: 'play', box: [0.205, 0.452, 0.017, 0.032], ramp: 'wood', body: 2, form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'boards', cell: 0.006, along: 'v' } });
S({ id: 'crate', plane: 'play', box: [0.565, 0.448, 0.032, 0.036], ramp: 'wood', body: 2, form: { kind: 'plane', yaw: 20 }, pattern: { kind: 'boards', cell: 0.009, along: 'u' } });
S({ id: 'pots', plane: 'play', box: [0.6, 0.458, 0.042, 0.026], ramp: 'teal', body: 1, form: { kind: 'round', of: 'cylinderX' }, pattern: { kind: 'weave', cell: 0.008 } });

// boats
S({ id: 'boatA', plane: 'play', group: 'hull', outline: P([[0.052, 0.548], [0.08, 0.566], [0.228, 0.566], [0.248, 0.556], [0.238, 0.6], [0.214, 0.634], [0.096, 0.634], [0.07, 0.598]]), ramp: 'red', body: 2, form: { kind: 'round', of: 'cylinderX' }, pattern: { kind: 'boards', cell: 0.012, along: 'u' } });
S({ id: 'boatA_rail', plane: 'play', outline: P([[0.052, 0.546], [0.08, 0.563], [0.228, 0.563], [0.25, 0.553], [0.248, 0.561], [0.228, 0.57], [0.08, 0.57], [0.054, 0.554]]), ramp: 'wood', body: 3, form: { kind: 'round', of: 'cylinderX' } });
S({ id: 'boatA_boot', plane: 'play', outline: P([[0.084, 0.618], [0.222, 0.618], [0.214, 0.634], [0.096, 0.634]]), ramp: 'red', body: 0, form: 'flat' });
S({ id: 'boatA_house', plane: 'play', box: [0.168, 0.516, 0.042, 0.05], ramp: 'white', body: 2, form: { kind: 'plane', yaw: -10 }, pattern: { kind: 'boards', cell: 0.008, along: 'u' } });
S({ id: 'boatA_win', plane: 'play', box: [0.176, 0.526, 0.012, 0.014], ramp: 'glass', body: 1, light: { gloss: 0.4 } });
S({ id: 'boatA_mast', plane: 'play', box: [0.112, 0.36, 0.0045, 0.206], ramp: 'wood', body: 3, form: { kind: 'round', of: 'cylinder' } });
S({ id: 'boatB', plane: 'play', group: 'hull', outline: P([[0.296, 0.592], [0.44, 0.588], [0.432, 0.612], [0.414, 0.626], [0.318, 0.626], [0.302, 0.612]]), ramp: 'teal', body: 2, form: { kind: 'round', of: 'cylinderX' }, pattern: { kind: 'boards', cell: 0.009, along: 'u' } });
S({ id: 'boatB_rail', plane: 'play', outline: P([[0.296, 0.59], [0.44, 0.586], [0.44, 0.593], [0.298, 0.597]]), ramp: 'wood', body: 3, form: { kind: 'round', of: 'cylinderX' } });
S({ id: 'boatC', plane: 'play', group: 'hull', outline: P([[0.704, 0.558], [0.81, 0.56], [0.82, 0.551], [0.812, 0.572], [0.799, 0.584], [0.718, 0.584], [0.708, 0.572]]), ramp: 'white', body: 1, form: { kind: 'round', of: 'cylinderX' }, pattern: { kind: 'boards', cell: 0.009, along: 'u' } });
S({ id: 'boatC_rail', plane: 'play', outline: P([[0.704, 0.556], [0.81, 0.558], [0.82, 0.549], [0.82, 0.555], [0.81, 0.564], [0.706, 0.562]]), ramp: 'red', body: 2, form: 'flat' });
S({ id: 'boatC_house', plane: 'play', box: [0.768, 0.528, 0.026, 0.031], ramp: 'red', body: 2, form: { kind: 'plane', yaw: 12 }, pattern: { kind: 'boards', cell: 0.007, along: 'u' } });
S({ id: 'boatC_mast', plane: 'play', box: [0.735, 0.44, 0.004, 0.12], ramp: 'wood', body: 3, form: { kind: 'round', of: 'cylinder' } });

// fore: the near jetty
S({ id: 'pileL', plane: 'fore', group: 'pile', outline: P([[0, 0.4], [0.03, 0.392], [0.05, 0.404], [0.05, 1], [0, 1]]), edge: { kind: 'chip', amp: 0.006, cell: 0.03 }, ramp: 'fore', body: 2, form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'streaks', cell: 0.01 } });
S({ id: 'pileL2', plane: 'fore', group: 'pile', outline: P([[0.054, 0.612], [0.068, 0.6], [0.082, 0.608], [0.082, 1], [0.054, 1]]), edge: { kind: 'chip', amp: 0.005, cell: 0.03 }, ramp: 'fore', body: 2, form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'streaks', cell: 0.01 } });
S({ id: 'pileR', plane: 'fore', group: 'pile', outline: P([[0.936, 0.47], [0.968, 0.46], [1, 0.466], [1, 1], [0.936, 1]]), edge: { kind: 'chip', amp: 0.006, cell: 0.03 }, ramp: 'fore', body: 2, form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'streaks', cell: 0.01 } });
S({ id: 'planks', plane: 'fore', outline: P([[0, 0.962], [0.14, 0.962], [0.14, 0.954], [0.33, 0.954], [0.33, 0.966], [0.56, 0.966], [0.56, 0.958], [0.79, 0.958], [0.79, 0.964], [1, 0.964], [1, 1], [0, 1]]), ramp: 'fore', body: 2, form: 'flat', pattern: { kind: 'boards', cell: 0.02, along: 'v' } });

for (const s of shapes) {
  const reg = { quay_wall: 'quay wall', quay_top: 'quay top', h3: 'house boards', h2: 'house rose', lh_tower: 'lighthouse', boatA: 'boat A', pileL: 'pile' }[s.id];
  if (reg) regions.push({ name: reg, box: s.box ?? bboxOf(s.outline), shape: s.id });
}
function bboxOf(o) { let a = 1, b = 1, c = 0, d = 0; for (const [x, y] of o) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [r3(a), r3(b), r3(c - a), r3(d - b)]; }

const out = {
  size: [480, 270], scene: [1, 1], planes: ['mid', 'far'], backdrop: true,
  palette: { ramps: Object.fromEntries(Object.entries(R).map(([k, v]) => [k, v.map(hex)])) },
  shapes: shapes.map((s) => {
    const { ramp, body, light, emis, pattern, ...rest } = s;
    return { ...rest, ...(pattern ? { pattern } : {}), ...(emis ? { emis } : {}), ...(light ? { gloss: light.gloss } : {}), _ramp: ramp, _body: body };
  }),
  light: {
    key: { azimuth: 125, elevation: 40, behind: false, color: '#8a92d0', intensity: 0.95 },
    fill: { near: 0.28, far: 0.33 },
    haze: { color: '#34365e', from: 0.15, to: 0.55 },
    lamps: [{ x: 0.468, y: 0.282, plane: 'play', color: '#ffb060', radius: 0.3 }, { x: 0.865, y: 0.241, plane: 'far', color: '#d8e4ff', radius: 0.1 }, { x: 0.468, y: 0.33, plane: 'mid', color: '#ffb060', radius: 0.22 }, ...lamps],
    mirrors: [],
  },
  motion: [],
  regions,
};
process.stdout.write(JSON.stringify(out, null, 1));
