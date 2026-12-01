import { CanvasTexture, Color, RepeatWrapping, SRGBColorSpace, TextureLoader, type Texture } from 'three';

/**
 * Procedural material textures drawn on a canvas at runtime: no downloads, any finish colour.
 * Phase 2 replaces these with scanned CC0 textures; the API stays the same.
 */

// Small value-noise + fbm, seeded so every finish is stable between reloads.
function noise2(seed: number) {
  const P = new Float32Array(256 * 256);
  let x = seed * 9301 + 49297;
  for (let i = 0; i < P.length; i++) {
    x = (x * 16807) % 2147483647;
    P[i] = (x / 2147483647) % 1;
  }
  const at = (i: number, j: number) => P[((j & 255) << 8) | (i & 255)];
  const n = (u: number, v: number) => {
    const i = Math.floor(u), j = Math.floor(v);
    const fu = u - i, fv = v - j;
    const su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
  };
  return (u: number, v: number, oct = 3) => {
    let sum = 0, amp = 0.5, f = 1;
    for (let o = 0; o < oct; o++) {
      sum += amp * n(u * f, v * f);
      f *= 2.03;
      amp *= 0.5;
    }
    return sum / (1 - Math.pow(0.5, oct));
  };
}

const rgb = (hex: string) => {
  const c = new Color(hex);
  return [c.r * 255, c.g * 255, c.b * 255];
};

function finish(canvas: HTMLCanvasElement, repeat: [number, number] = [1, 1]): Texture {
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
}

/** Straight-grain wood value at (u,v), grain running along v. Returns 0 (light) … 1 (dark). */
function grainAt(fbm: ReturnType<typeof noise2>, u: number, v: number, rings: number) {
  const warp = fbm(u * 2.2, v * 0.35) * 2.4 + fbm(u * 7, v * 1.2, 2) * 0.35;
  const g = u * rings + warp * 3;
  const ring = Math.pow(Math.abs(Math.sin(g * Math.PI)), 5);
  const pores = fbm(u * 180, v * 6, 2);
  const figure = fbm(u * 3, v * 3);
  return Math.min(1, ring * 0.55 + pores * 0.35 + figure * 0.25);
}

const cache = new Map<string, Texture>();

/** Veneer leaf. bookmatch mirrors the grain about the centre, like consecutive leaves opened out. */
export function veneer(hex: string, bookmatch = true, seed = 7): Texture {
  const key = `v${hex}${bookmatch}${seed}`;
  if (cache.has(key)) return cache.get(key)!;
  const W = 512, H = 512;
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const fbm = noise2(seed);
  const [r, g, b] = rgb(hex);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let u = x / W;
      if (bookmatch) u = u < 0.5 ? u : 1 - u;
      const d = grainAt(fbm, u * 1.6, y / H, 9);
      const k = 1.22 - d * 0.62; // light → dark
      const i = (y * W + x) * 4;
      img.data[i] = Math.min(255, r * k);
      img.data[i + 1] = Math.min(255, g * k * 0.985);
      img.data[i + 2] = Math.min(255, b * k * 0.96);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = finish(c);
  cache.set(key, t);
  return t;
}

/** Engineered floor planks: 8 rows per tile, staggered joints, per-plank tint. */
export function planks(hex: string, repeat: [number, number]): Texture {
  const key = `p${hex}${repeat}`;
  if (cache.has(key)) return cache.get(key)!;
  // Same planks at another repeat: share the drawn image instead of drawing it again.
  const base = [...cache.entries()].find(([k]) => k.startsWith(`p${hex}`))?.[1];
  if (base) {
    const t = base.clone();
    t.repeat.set(...repeat);
    t.needsUpdate = true;
    cache.set(key, t);
    return t;
  }
  const W = 512, H = 512, ROWS = 4;
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const fbm = noise2(3);
  const [r, g, b] = rgb(hex);
  for (let y = 0; y < H; y++) {
    const row = Math.floor((y / H) * ROWS);
    const rv = ((y / H) * ROWS) % 1;
    const offset = ((row * 0.37) % 1);
    for (let x = 0; x < W; x++) {
      const along = (x / W + offset) % 1; // two planks per row
      const plank = Math.floor(along * 2);
      const pu = (along * 2) % 1;
      const seedTint = Math.sin((row * 13.1 + plank * 7.7) * 12.9898) * 0.5 + 0.5;
      const d = grainAt(fbm, rv * 1.4 + row * 3.1 + plank, pu * 0.9, 7);
      let k = 1.18 - d * 0.5 - (seedTint - 0.5) * 0.18;
      if (rv < 0.012 || rv > 0.988 || pu < 0.003 || pu > 0.997) k *= 0.45; // joints
      const i = (y * W + x) * 4;
      img.data[i] = Math.min(255, r * k);
      img.data[i + 1] = Math.min(255, g * k);
      img.data[i + 2] = Math.min(255, b * k * 0.97);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
}

/** Matte laminate: flat colour with a faint suede texture so it doesn't read as plastic. */
export function laminate(hex: string): Texture {
  const key = `l${hex}`;
  if (cache.has(key)) return cache.get(key)!;
  const W = 256, H = 256;
  const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const fbm = noise2(11);
  const [r, g, b] = rgb(hex);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = 0.97 + fbm(x / 6, y / 6, 2) * 0.06;
      const i = (y * W + x) * 4;
      img.data[i] = Math.min(255, r * k);
      img.data[i + 1] = Math.min(255, g * k);
      img.data[i + 2] = Math.min(255, b * k);
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = finish(c);
  cache.set(key, t);
  return t;
}

/* ------------------------------------------------------------------------------------------
 * Scanned CC0 textures from Poly Haven (polyhaven.com), 1k, recompressed into /public/tex.
 * Each scan is tinted to the exact catalogue colour of a finish, so the swatches stay truthful
 * and one scan can serve several finishes (e.g. the four floor colours).
 * ---------------------------------------------------------------------------------------- */
export type ScanId =
  | 'american_walnut_veneer' | 'teak_veneer' | 'oak_veneer_01' | 'rosewood_veneer_02' | 'ash_veneer'
  | 'wood_floor' | 'plywood' | 'marble_01' | 'white_plaster_02' | 'rough_linen';

/** Average colour of each scan's colour map, measured offline; used to compute tints. */
const SCAN_AVG: Record<ScanId, string> = {
  american_walnut_veneer: '#726e68',
  ash_veneer: '#ab947d',
  marble_01: '#b09c79',
  oak_veneer_01: '#a17e57',
  plywood: '#7e6140',
  rosewood_veneer_02: '#b27955',
  rough_linen: '#90aacd',
  teak_veneer: '#af8257',
  white_plaster_02: '#8d877a',
  wood_floor: '#7f5f41',
};

export interface Scan { map: Texture; normal: Texture; rough: Texture }
const scans = new Map<string, Scan>();
const loader = new TextureLoader();

function loadTex(url: string, srgb: boolean, repeat: [number, number], rotate: boolean) {
  const t = loader.load(url);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  if (rotate) {
    t.center.set(0.5, 0.5);
    t.rotation = Math.PI / 2;
  }
  return t;
}

/** Load (once per id + repeat) a scan's colour, normal and roughness maps. */
export function scan(id: ScanId, repeat: [number, number] = [1, 1], rotate = false): Scan {
  const key = `${id}|${repeat}|${rotate}`;
  let s = scans.get(key);
  if (!s) {
    const base = `/tex/${id}`;
    s = {
      map: loadTex(`${base}_diff.jpg`, true, repeat, rotate),
      normal: loadTex(`${base}_nor.jpg`, false, repeat, rotate),
      rough: loadTex(`${base}_rough.jpg`, false, repeat, rotate),
    };
    scans.set(key, s);
  }
  return s;
}

/** Linear-space multiplier that turns a scan's average colour into the target finish colour. */
export function tintFor(id: ScanId, hex: string): Color {
  const a = new Color(SCAN_AVG[id]), t = new Color(hex);
  const k = (x: number, y: number) => Math.min(3, x / Math.max(0.004, y));
  return new Color(k(t.r, a.r), k(t.g, a.g), k(t.b, a.b));
}
