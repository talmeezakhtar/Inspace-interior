/**
 * The static architecture of the house as plain data: one list of boxes that both the website
 * (three.js) and the Blender bake script build from, so the baked lightmap always lines up with
 * what the site renders. Moving parts (doors, drawers, hardware) stay in House.tsx.
 * No imports: this file also runs under plain Node for the bake export.
 *
 * House: x -8…8, z -6…6, y up, front door faces +z.
 */
export type V3 = [number, number, number];
export type Group = 'base' | 'walls' | 'furniture' | 'roof';

export interface Prim {
  /** Key into the material table (M in scene/materials.ts). */
  mat: string;
  group: Group;
  p: V3;
  s: V3;
  /** false = not lightmapped (glass); rendered with realtime light only. */
  bake?: boolean;
}

const H = 3.2;
interface Opening { from: number; to: number; bottom: number; top: number; glass?: boolean }

function wall(out: Prim[], a: [number, number], b: [number, number], t = 0.2, ext = 0, open: Opening[] = []) {
  const alongX = a[1] === b[1];
  const len = Math.abs(alongX ? b[0] - a[0] : b[1] - a[1]);
  const at = (u: number, y: number, du: number, dy: number, mat: string, thick = t, bake = true) => {
    const c = (alongX ? a[0] : a[1]) + u;
    out.push({
      mat,
      group: 'walls',
      bake,
      p: alongX ? [c, y, a[1]] : [a[0], y, c],
      s: alongX ? [du, dy, thick] : [thick, dy, du],
    });
  };
  let u = -ext;
  for (const o of [...open].sort((x, y) => x.from - y.from)) {
    if (o.from > u) at((u + o.from) / 2, H / 2, o.from - u, H, 'wall');
    if (o.bottom > 0) at((o.from + o.to) / 2, o.bottom / 2, o.to - o.from, o.bottom, 'wall');
    at((o.from + o.to) / 2, (o.top + H) / 2, o.to - o.from, H - o.top, 'wall');
    if (o.glass) {
      const w = o.to - o.from, h = o.top - o.bottom, cu = (o.from + o.to) / 2, cy = (o.top + o.bottom) / 2;
      at(cu, cy, w, h, 'glass', 0.02, false);
      at(cu, o.top - 0.03, w, 0.06, 'frame', 0.08);
      at(cu, o.bottom + 0.03, w, 0.06, 'frame', 0.08);
      at(o.from + 0.03, cy, 0.06, h, 'frame', 0.08);
      at(o.to - 0.03, cy, 0.06, h, 'frame', 0.08);
      const n = Math.round(w / 1.4);
      for (let k = 1; k < n; k++) at(o.from + (w * k) / n, cy, 0.04, h, 'frame', 0.06);
    }
    u = o.to;
  }
  if (u < len + ext) at((u + len + ext) / 2, H / 2, len + ext - u, H, 'wall');
}

export function buildLayout(): Prim[] {
  const P: Prim[] = [];
  const box = (group: Group, mat: string, p: V3, s: V3) => P.push({ group, mat, p, s });

  // Plinth, entrance step, floors (they read as the plan at the start of the tour)
  box('base', 'plinth', [0, -0.15, 0.4], [17.4, 0.3, 13.6]);
  box('base', 'plinth', [-1, -0.22, 8.2], [1.6, 0.16, 2.6]);
  box('base', 'floor', [0, 0.01, 2.95], [15.8, 0.02, 5.9]);
  box('base', 'tile', [4.5, 0.01, -2.95], [6.8, 0.02, 5.9]);
  box('base', 'floorBed', [-3.5, 0.01, -2.95], [8.8, 0.02, 5.9]);

  // Walls with windows and the door opening
  wall(P, [-8, 6], [8, 6], 0.2, 0.1, [
    { from: 1, to: 5.6, bottom: 0.35, top: 2.85, glass: true },
    { from: 6.4, to: 7.6, bottom: 0, top: 2.5 },
    { from: 9.5, to: 15, bottom: 0.35, top: 2.85, glass: true },
  ]);
  wall(P, [-8, -6], [8, -6], 0.2, 0.1, [
    { from: 5.6, to: 7.4, bottom: 0.9, top: 2.6, glass: true },
    { from: 11, to: 14, bottom: 1.1, top: 2.3, glass: true },
  ]);
  wall(P, [-8, -6], [-8, 6]);
  wall(P, [8, -6], [8, 6], 0.2, 0, [
    { from: 2, to: 4, bottom: 1.1, top: 2.3, glass: true },
    { from: 7, to: 11, bottom: 0.35, top: 2.85, glass: true },
  ]);
  wall(P, [-8, 0], [1, 0], 0.14, 0, [{ from: 6.4, to: 8.2, bottom: 0, top: 2.4 }]);
  wall(P, [1, -6], [1, 0], 0.14);
  box('walls', 'walnut', [-1.64, 1.27, 6.11], [0.08, 2.54, 0.04]);
  box('walls', 'walnut', [-0.36, 1.27, 6.11], [0.08, 2.54, 0.04]);
  box('walls', 'walnut', [-1, 2.5, 6.11], [1.36, 0.08, 0.04]);

  const F = (mat: string, p: V3, s: V3) => box('furniture', mat, p, s);
  // Living: veneer feature wall, TV unit, sofa, coffee table, rug
  F('wallVeneer', [-7.87, 1.6, 3], [0.04, 3.2, 4.2]);
  F('walnut', [-7.62, 0.22, 3], [0.5, 0.42, 3]);
  F('dark', [-7.8, 1.45, 3], [0.05, 0.95, 1.7]);
  F('rug', [-5.2, 0.022, 3], [3.2, 0.005, 3.4]);

  // Dining

  // Kitchen: carcass, quartz, laminate shutters, wall units, island
  F('walnut', [4.5, 0.43, -5.6], [6.4, 0.86, 0.6]);
  F('quartz', [4.5, 0.88, -5.6], [6.4, 0.04, 0.62]);
  for (let k = 0; k < 10; k++) F('laminate', [1.62 + k * 0.64, 0.45, -5.29], [0.62, 0.78, 0.02]);
  for (const x of [2.15, 6.85]) {
    for (const k of [-1, 1]) F('laminate', [x + k * 0.425, 1.95, -5.53], [0.84, 0.8, 0.02]);
    F('walnut', [x, 1.95, -5.74], [1.7, 0.8, 0.4]);
  }
  F('laminate', [4.5, 0.43, -2.6], [2.6, 0.86, 1.0]);
  F('quartz', [4.5, 0.88, -2.6], [2.7, 0.04, 1.1]);

  // Bedroom: bed, headboard, wardrobe carcass and its two fixed shutters
  F('walnut', [-6.85, 0.2, -2.6], [2.1, 0.4, 1.8]);
  F('walnut', [-7.86, 0.75, -2.6], [0.08, 1.3, 2.0]);
  // Wardrobe: closed right half; the left bay opens onto a real interior (warm white laminate).
  F('walnut', [-4.3, 1.35, -5.62], [2.2, 2.7, 0.56]);
  F('interior', [-6.5, 1.35, -5.88], [2.2, 2.7, 0.04]);
  F('interior', [-7.58, 1.35, -5.62], [0.04, 2.7, 0.56]);
  F('interior', [-6.5, 2.68, -5.62], [2.2, 0.04, 0.56]);
  F('interior', [-6.5, 0.05, -5.62], [2.2, 0.1, 0.56]);
  F('interior', [-6.45, 1.35, -5.62], [0.04, 2.6, 0.54]);
  for (const y of [0.75, 1.3, 1.85, 2.3]) F('interior', [-5.915, y, -5.62], [1.03, 0.03, 0.52]);
  F('interior', [-7.015, 2.42, -5.62], [1.09, 0.03, 0.52]);
  for (const x of [-4.85, -3.75]) F('wardrobe', [x, 1.35, -5.32], [1.08, 2.66, 0.03]);

  // Roof slab
  box('roof', 'roof', [0, 3.33, 0.3], [17.6, 0.26, 13.4]);
  return P;
}

/** Lights shared by the realtime scene and the bake, in three.js world units. */
export const BAKE_LIGHTS = {
  sun: { pos: [-14, 9, -6] as V3, color: '#ffb27a', intensity: 2.2 },
  sky: { color: '#7d8db0', ground: '#3a2a1e', intensity: 0.55 },
  rooms: [[-4.5, 2.7, 3], [4.5, 2.4, 3], [4.5, 2.6, -3], [-4.5, 2.7, -3], [-1, 2.9, 7.1]] as V3[],
  roomColor: '#ffbf80',
  roomIntensity: 9,
};

/** Albedo of each material for light bounces in the bake (average colour of its default finish). */
export const BAKE_ALBEDO: Record<string, [string, number]> = {
  wall: ['#e7e0d4', 0.92],
  plinth: ['#2b2521', 0.85],
  floor: ['#9c7650', 0.5],
  floorBed: ['#9c7650', 0.55],
  tile: ['#cfc8bc', 0.4],
  walnut: ['#5e3c27', 0.5],
  wallVeneer: ['#5e3c27', 0.45],
  wardrobe: ['#b48c5c', 0.45],
  laminate: ['#7c8a76', 0.6],
  quartz: ['#ece8e1', 0.2],
  dark: ['#1c1917', 0.4],
  fabric: ['#c8bead', 1],
  linen: ['#ece6db', 1],
  rug: ['#d6ccbb', 1],
  interior: ['#e9e2d6', 0.6],
  frame: ['#2a2826', 0.4],
  roof: ['#d9d2c6', 0.85],
};

/**
 * Furniture that is not a box: downloaded CC0 models (public/models, sources in models-src) and
 * the procedural sofa and bed. Blender places them as shadow casters in the bake; the site renders
 * them itself. Positions in three.js units; rotY turns about the vertical axis.
 */
export const PROPS: { id: string; p: V3; rotY?: number; scale?: number }[] = [
  { id: 'modern_coffee_table_01', p: [-5.3, 0, 3] },
  { id: 'modern_arm_chair_01', p: [-5.4, 0, 5.15], rotY: Math.PI },
  { id: 'potted_plant_02', p: [-2.75, 0, 0.65] },
  { id: 'throw_pillows_01', p: [-3.66, 0.49, 2.3], rotY: -Math.PI / 2, scale: 0.85 },
  { id: 'throw_pillows_01', p: [-3.66, 0.49, 3.7], rotY: -Math.PI / 2, scale: 0.85 },
  { id: 'wooden_table_02', p: [4.5, 0, 3], scale: 1.15 },
  { id: 'dining_chair_02', p: [4.18, 0, 2.38] },
  { id: 'dining_chair_02', p: [4.82, 0, 2.38] },
  { id: 'dining_chair_02', p: [4.18, 0, 3.62], rotY: Math.PI },
  { id: 'dining_chair_02', p: [4.82, 0, 3.62], rotY: Math.PI },
  { id: 'ceramic_vase_02', p: [4.5, 0.92, 3] },
];

/** Shadow casters for the bake only, standing in for the procedural sofa and bed. */
export const OCCLUDERS: { p: V3; s: V3 }[] = [
  { p: [-3.6, 0.27, 3], s: [1.05, 0.46, 2.7] },
  { p: [-3.19, 0.6, 3], s: [0.24, 0.62, 2.7] },
  { p: [-6.8, 0.56, -2.6], s: [2.0, 0.3, 1.8] },
];
