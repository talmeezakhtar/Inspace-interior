import gsap from 'gsap';
import { Color, MeshPhysicalMaterial, MeshStandardMaterial, Vector2 } from 'three';
import { DEFAULT_FINISH, finishFor, type FinishTarget } from '../data/products';
import { laminate, scan, tintFor, type Scan, type ScanId } from './textures';

const mat = (color: string, o: Partial<MeshStandardMaterial> = {}) =>
  Object.assign(new MeshStandardMaterial({ color, roughness: 0.85 }), o);
const metal = (color: string, roughness = 0.3) =>
  new MeshPhysicalMaterial({ color, metalness: 1, roughness, clearcoat: 0.3, clearcoatRoughness: 0.4 });

export const M = {
  wall: mat('#e7e0d4', { roughness: 0.92 }),
  plinth: mat('#2b2521'),
  ground: mat('#1a1613', { roughness: 1 }),
  floor: mat('#ffffff', { roughness: 0.5 }),
  floorBed: mat('#ffffff', { roughness: 0.55 }),
  tile: mat('#cfc8bc', { roughness: 0.4 }),
  walnut: mat('#ffffff', { roughness: 0.5 }),
  door: mat('#ffffff', { roughness: 0.42 }),
  wallVeneer: mat('#ffffff', { roughness: 0.45 }),
  wardrobe: mat('#ffffff', { roughness: 0.45 }),
  fluted: mat('#9b7650', { roughness: 0.6 }),
  laminate: mat('#ffffff', { roughness: 0.62 }),
  quartz: new MeshPhysicalMaterial({ color: '#ece8e1', roughness: 0.18, clearcoat: 0.6 }),
  dark: mat('#1c1917', { roughness: 0.4 }),
  fabric: mat('#c8bead', { roughness: 1 }),
  sofa: mat('#232120', { roughness: 1 }),
  linen: mat('#ece6db', { roughness: 1 }),
  rug: mat('#d6ccbb', { roughness: 1 }),
  interior: mat('#e9e2d6', { roughness: 0.6 }),
  steel: new MeshPhysicalMaterial({ color: '#c9ccce', metalness: 1, roughness: 0.28 }),
  brushed: new MeshPhysicalMaterial({ color: '#b5b8ba', metalness: 1, roughness: 0.42 }),
  blackGlass: new MeshPhysicalMaterial({ color: '#0d0d0e', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 }),
  led: mat('#fff4e0', { emissive: new Color('#ffe2b0'), emissiveIntensity: 0 }),
  duvet: mat('#f1ece3', { roughness: 1 }),
  throwBlanket: mat('#8a6a52', { roughness: 1 }),
  oakTray: mat('#c9a87e', { roughness: 0.7 }),
  frame: mat('#2a2826', { roughness: 0.4, metalness: 0.6 }),
  pull: metal('#9a5b3a', 0.42),
  cabinet: metal('#7a5a38', 0.38),
  knob: metal('#c8c6bf', 0.3),
  corian: new MeshPhysicalMaterial({ color: '#f1eee8', roughness: 0.35, clearcoat: 0.5 }),
  lockBody: new MeshPhysicalMaterial({ color: '#121212', roughness: 0.25, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08 }),
  lockLever: metal('#1a1a1a', 0.35),
  keypad: mat('#0e0d0c', { emissive: new Color('#9fd8ff'), emissiveIntensity: 0 }),
  finger: mat('#0e0d0c', { emissive: new Color('#38d27a'), emissiveIntensity: 0 }),
  safe: new MeshPhysicalMaterial({ color: '#232323', roughness: 0.5, metalness: 0.5 }),
  core: mat('#d1b083', { roughness: 0.8 }),
  core2: mat('#b38e5f', { roughness: 0.8 }),
  glue: mat('#3c2a1c', { roughness: 0.9 }),
  glass: mat('#ffd6a0', { transparent: true, opacity: 0.28, roughness: 0.05, emissive: new Color('#ffb057'), emissiveIntensity: 0.25, depthWrite: false }),
  roof: mat('#d9d2c6', { transparent: true }),
};

/** Roughness per metal finish name, so patina reads matte and gold reads polished. */
const METAL_ROUGH: Record<string, [number, number]> = {
  'Antique copper': [1, 0.42],
  Verdigris: [0.25, 0.72],
  'Brass gold': [1, 0.24],
  Gold: [1, 0.22],
  Pewter: [1, 0.4],
  'Matte black': [0.5, 0.62],
  'Antique bronze': [1, 0.45],
  'Brushed steel': [1, 0.34],
  Satin: [1, 0.36],
  Antique: [1, 0.45],
  'Rose gold': [1, 0.26],
};

function tweenColor(m: MeshStandardMaterial, hex: string) {
  const to = new Color(hex);
  gsap.to(m.color, { r: to.r, g: to.g, b: to.b, duration: 0.6, ease: 'power2.out' });
}

/** Veneer finish → Poly Haven scan of that species. */
export const VENEER_SCAN: Record<string, ScanId> = {
  'American walnut': 'american_walnut_veneer',
  'Burma teak': 'teak_veneer',
  'European oak': 'oak_veneer_01',
  Rosewood: 'rosewood_veneer_02',
  'White ash': 'ash_veneer',
};

/** Put a tinted scan on a material: colour, normal and roughness maps, with a short dip to hide the swap. */
function setScan(m: MeshStandardMaterial, s: Scan, id: ScanId, hex: string, rough = 1, normal = 0.6) {
  const changed = m.map !== s.map;
  m.map = s.map;
  m.normalMap = s.normal;
  m.roughnessMap = s.rough;
  m.normalScale = new Vector2(normal, normal);
  m.roughness = rough;
  if (changed) m.needsUpdate = true;
  const to = tintFor(id, hex);
  gsap.fromTo(m.color, { r: to.r * 0.75, g: to.g * 0.75, b: to.b * 0.75 }, { r: to.r, g: to.g, b: to.b, duration: 0.6, ease: 'power2.out' });
}

function setMap(m: MeshStandardMaterial, map: MeshStandardMaterial['map']) {
  m.map = map;
  m.color.set('#ffffff');
  m.needsUpdate = true;
  // A short brightness dip hides the texture swap.
  gsap.fromTo(m.color, { r: 0.75, g: 0.75, b: 0.75 }, { r: 1, g: 1, b: 1, duration: 0.6, ease: 'power2.out' });
}

/** Apply a product finish to every surface it covers in the house. */
export function applyFinish(target: FinishTarget, name: string) {
  const f = finishFor(target, name);
  if (!f) return;
  switch (target) {
    case 'door':
    case 'wall':
    case 'wardrobe': {
      const id = VENEER_SCAN[name] ?? 'american_walnut_veneer';
      const m = target === 'door' ? M.door : target === 'wall' ? M.wallVeneer : M.wardrobe;
      // Scans are shot with the grain running across; veneer panels run it vertically.
      return setScan(m, scan(id, [1, 1], true), id, f.hex, 0.75, 0.5);
    }
    case 'floor':
      setScan(M.floor, scan('wood_floor', [7.2, 2.7]), 'wood_floor', f.hex, 0.85, 0.7);
      return setScan(M.floorBed, scan('wood_floor', [4, 2.7]), 'wood_floor', f.hex, 0.85, 0.7);
    case 'laminate': return setMap(M.laminate, laminate(f.hex));
    case 'fluted': return tweenColor(M.fluted, f.hex);
    case 'frame': return tweenColor(M.frame, f.hex);
    case 'pull':
    case 'cabinet':
    case 'knob': {
      const m = M[target];
      const [metalness, roughness] = METAL_ROUGH[name] ?? [1, 0.3];
      tweenColor(m, f.hex);
      gsap.to(m, { metalness, roughness, duration: 0.6 });
      return;
    }
  }
}

/**
 * After the bake, moving parts (doors, drawers, hardware) are lit only by realtime light. A
 * stronger environment term on the shared materials brings them up to the baked surfaces, whose
 * lightmapped copies keep envMapIntensity low (see bake/Statics.tsx).
 */
export function liftForBake() {
  for (const m of Object.values(M)) (m as MeshStandardMaterial).envMapIntensity = 2.2;
}

export function applyDefaults() {
  // Fixed surfaces: tinted scans for joinery, plaster, stone, fabric and the plywood cores.
  setScan(M.walnut, scan('american_walnut_veneer', [1, 1], true), 'american_walnut_veneer', '#5e3c27', 0.7, 0.5);
  // Walls: painted finish. Keep only the plaster's surface relief; its colour reads as stains.
  const plaster = scan('white_plaster_02', [3, 3]);
  Object.assign(M.wall, { normalMap: plaster.normal, roughnessMap: plaster.rough, roughness: 1, needsUpdate: true });
  M.wall.normalScale.set(0.25, 0.25);
  setScan(M.quartz, scan('marble_01', [3, 1]), 'marble_01', '#ece8e1', 0.35, 0.3);
  setScan(M.fabric, scan('rough_linen', [3, 3]), 'rough_linen', '#c8bead', 1, 0.8);
  setScan(M.sofa, scan('rough_linen', [3, 3]), 'rough_linen', '#262422', 1, 0.9);
  setScan(M.linen, scan('rough_linen', [3, 3]), 'rough_linen', '#ece6db', 1, 0.8);
  setScan(M.core, scan('plywood', [1, 1], true), 'plywood', '#d1b083', 0.9, 0.6);
  setScan(M.core2, scan('plywood', [1, 1], true), 'plywood', '#b38e5f', 0.9, 0.6);
  for (const [t, n] of Object.entries(DEFAULT_FINISH)) applyFinish(t as FinishTarget, n!);
}
