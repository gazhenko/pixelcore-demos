// @ts-check
// The level in world px (scene 2400 × 270): one source for the plan (brief.mjs) and the game (main.js).
export const SCENE = [2400, 270];
export const WATER_Y = 232;              // the still water's line
export const START_X = 80;

/** quays and walkways: [x0, x1, top] — solid from top to SLAB_BOTTOM; tiles are 8 px */
export const SLAB_BOTTOM = 240;
export const SLABS = [
  [0, 400, 208],                         // A: the first quay
  [448, 688, 208],                       // B
  [688, 696, 200], [696, 704, 192], [704, 712, 184], [712, 720, 176],   // stair up
  [720, 984, 168],                       // C: the raised walk over an arch
  [1032, 1072, 192],                     // D1: stepping stone
  [1120, 1160, 200],                     // D2
  [1208, 1496, 208],                     // E
  [1552, 1816, 208],                     // F
  [1640, 1664, 192],                     // a fallen block on F (a wall to hop)
  [1816, 1824, 200], [1824, 1832, 192], [1832, 1840, 184],              // stair up
  [1840, 2048, 176],                     // G: the upper walk
  [2048, 2056, 184], [2056, 2064, 192], [2064, 2072, 200],              // stair down
  [2072, 2400, 208],                     // H: the last quay and the door
];
/** which slab runs are thin walkways on arches (their underside is open over the water) */
export const RAISED = [[720, 984, 168], [1840, 2048, 176]];

/** the lamps: glass centre (world px), the fixture kind, which side a bracket's wall is */
export const LAMPS = [
  { x: 236, y: 180, kind: 'post' },
  { x: 613, y: 176, kind: 'bracket', side: -1 },
  { x: 900, y: 132, kind: 'hanging' },
  { x: 1300, y: 180, kind: 'post' },
  { x: 1733, y: 176, kind: 'bracket', side: -1 },
  { x: 1960, y: 148, kind: 'post' },
  { x: 2229, y: 176, kind: 'bracket', side: -1 },
];
/** near-arcade piers (play plane, behind the hero): x centre, width, foot y */
export const PIERS = [
  { x: 120, w: 20 }, { x: 380, w: 20 }, { x: 596, w: 22 }, { x: 846, w: 20 }, { x: 1100, w: 18 },
  { x: 1340, w: 22 }, { x: 1590, w: 20 }, { x: 1716, w: 22 }, { x: 1990, w: 20 }, { x: 2212, w: 22 },
];
/** the great door at the end: left, top, width, height (foot on quay H at 208) */
export const DOOR = { x: 2312, y: 132, w: 64, h: 76 };
export const GOAL_X = 2344;
