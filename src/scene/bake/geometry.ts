import { BoxGeometry, BufferAttribute, type BufferGeometry } from 'three';
import type { Prim } from '../../data/layout.ts';

/**
 * Builds the static boxes and packs every face into one lightmap atlas (uv1). Runs both in the
 * browser and under Node for the bake export, so Blender and three.js share identical UVs.
 */
export const ATLAS = 4096;
const PAD = 4;

/** Face sizes in BoxGeometry order: +x, -x, +y, -y, +z, -z (u extent, v extent). */
function faces([w, h, d]: [number, number, number]): [number, number][] {
  return [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
}

/** Lower texel density for big surfaces nobody looks at closely. */
const densityScale = (p: Prim) => (p.mat === 'plinth' ? 0.3 : p.mat === 'roof' ? 0.45 : p.mat === 'wall' ? 0.8 : 1);

interface Rect { x: number; y: number; w: number; h: number }

function pack(prims: Prim[], density: number): Rect[][] | null {
  const items: { pi: number; fi: number; w: number; h: number }[] = [];
  prims.forEach((p, pi) =>
    faces(p.s).forEach(([u, v], fi) => {
      // Undersides are never seen: give them a token rect.
      const k = fi === 3 ? 0 : density * densityScale(p);
      items.push({ pi, fi, w: Math.max(2, Math.ceil(u * k)), h: Math.max(2, Math.ceil(v * k)) });
    }),
  );
  const order = items.map((_, i) => i).sort((a, b) => items[b].h - items[a].h || items[b].w - items[a].w || a - b);
  const out: Rect[][] = prims.map(() => []);
  let x = 0, y = 0, row = 0;
  for (const i of order) {
    const it = items[i];
    const W = it.w + PAD * 2, Hh = it.h + PAD * 2;
    if (W > ATLAS) return null;
    if (x + W > ATLAS) (x = 0), (y += row), (row = 0);
    if (y + Hh > ATLAS) return null;
    out[it.pi][it.fi] = { x: x + PAD, y: y + PAD, w: it.w, h: it.h };
    x += W;
    row = Math.max(row, Hh);
  }
  return out;
}

/** Find the highest texel density (px per metre) that fits the atlas. Deterministic. */
export function packAtlas(prims: Prim[]) {
  for (let d = 200; d > 4; d *= 0.95) {
    const r = pack(prims, d);
    if (r) return { density: d, rects: r };
  }
  throw new Error('lightmap atlas overflow');
}

export function boxWithLightmapUV(p: Prim, rects: Rect[]): BufferGeometry {
  const g = new BoxGeometry(...p.s);
  g.translate(...p.p);
  const uv = g.attributes.uv;
  const uv1 = new Float32Array(uv.count * 2);
  for (let i = 0; i < uv.count; i++) {
    const r = rects[Math.floor(i / 4)];
    uv1[i * 2] = (r.x + uv.getX(i) * r.w) / ATLAS;
    uv1[i * 2 + 1] = (r.y + uv.getY(i) * r.h) / ATLAS;
  }
  g.setAttribute('uv1', new BufferAttribute(uv1, 2));
  return g;
}
