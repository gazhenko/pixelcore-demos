// node tools/brief.mjs > brief.json — the plan's brief from level.js (px → shares of the scene)
import { SCENE, SLABS, SLAB_BOTTOM, LAMPS, PIERS, DOOR, WATER_Y, START_X } from '../level.js';
const [SW, SH] = SCENE, fx = (x) => +(x / SW).toFixed(5), fy = (y) => +(y / SH).toFixed(5);
const box = (x, y, w, h) => [fx(x), fy(y), fx(w), fy(h)];
const shapes = [
  { id: 'sky', plane: 'sky', box: [0, 0, 1, 1], tone: '#1a2330', form: 'flat' },
  { id: 'fararches', plane: 'bg3', box: box(0, 20, SW, 212), tone: '#2c3846', form: 'relief', pattern: 'none' },
  { id: 'midarcade', plane: 'bg2', box: box(0, 10, SW, 56), tone: '#34404e', form: 'relief', pattern: { kind: 'courses', cell: 0.05 } },
  ...Array.from({ length: 34 }, (_, i) => ({ id: `midpier${i}`, plane: 'bg2', box: box(i * 72 + 20, 50, 22, 182), tone: '#34404e', form: 'relief', pattern: { kind: 'courses', cell: 0.05 }, group: 'midpier' })),
  { id: 'backwall', plane: 'bg1', box: box(0, 0, SW, 64), tone: '#3e4a58', form: 'relief', pattern: { kind: 'courses', cell: 0.035 } },
  ...Array.from({ length: 20 }, (_, i) => ({ id: `backpier${i}`, plane: 'bg1', box: box(i * 124, 56, 40, 176), tone: '#3e4a58', form: 'relief', pattern: { kind: 'courses', cell: 0.035 }, group: 'backpier' })),
  { id: 'forevault', plane: 'fore', box: box(0, 0, SW, 20), tone: '#0e1218', form: 'relief', edge: { kind: 'chip', amp: 0.02, cell: 0.05 } },
  ...[300, 1010, 1530, 2110].map((x, i) => ({ id: `forepillar${i}`, plane: 'fore', box: box(x, 0, 30, SH), tone: '#0c1016', form: 'relief', group: 'forepillar' })),
  { id: 'water', plane: 'play', box: box(0, WATER_Y, SW, SH - WATER_Y), tone: '#0b1119', form: 'flat', reflect: 0.6, gloss: 0.6 },
  ...SLABS.map(([x0, x1, top], i) => ({ id: `quay${i}`, plane: 'play', box: box(x0, top, x1 - x0, SLAB_BOTTOM - top), tone: '#4a5662', form: 'relief', pattern: { kind: 'courses', cell: 0.035 }, cast: 'slab', group: 'quay' })),
  ...PIERS.map((p, i) => ({ id: `pier${i}`, plane: 'play', box: box(p.x - p.w / 2, 24, p.w, 184), tone: '#465260', form: { kind: 'round', of: 'cylinder' }, pattern: { kind: 'courses', cell: 0.035 }, cast: 'none', group: 'pier' })),
  { id: 'door', plane: 'play', box: box(DOOR.x, DOOR.y, DOOR.w, DOOR.h), tone: '#3a2a20', form: 'flat', pattern: 'boards', role: 'opening', cast: 'none' },
  { id: 'hero', plane: 'play', box: box(START_X - 8, 180, 16, 28), tone: '#5a2a24', figure: true },
];
const brief = {
  size: [480, 270], scene: [SW / 480, SH / 270], start: [fx(START_X), fy(208)], planes: ['bg1', 'bg2', 'bg3'], backdrop: true, kind: 'game',
  shapes,
  light: {
    key: { azimuth: 125, elevation: 40, behind: false, color: '#8fa6c4', intensity: 0.3 },
    fill: { near: 0.24, far: 0.4 },
    haze: { color: '#4a5e74', from: 0.14, to: 0.64 },
    lamps: LAMPS.map((l) => ({ x: fx(l.x), y: fy(l.y), radius: 0.355, color: '#ffb46a' })),
    mirrors: [{ axis: 'y', line: fy(WATER_Y), plane: 'play' }],
  },
  motion: [],
  regions: [
    { name: 'quay', box: box(0, 208, 400, 24), shape: 'quay0' },
    { name: 'backwall', box: box(124, 64, 40, 140), shape: 'backpier1' },
  ],
};
console.log(JSON.stringify(brief, null, 1));
