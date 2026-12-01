/**
 * Writes scripts/out/bake.json: the static house geometry with lightmap UVs, material albedos
 * and lights, for scripts/build_house.py to bake in Blender.
 * Run: node scripts/bake-export.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { BAKE_ALBEDO, BAKE_LIGHTS, OCCLUDERS, PROPS, buildLayout } from '../src/data/layout.ts';
import { ATLAS, boxWithLightmapUV, packAtlas } from '../src/scene/bake/geometry.ts';

const prims = buildLayout().filter((p) => p.bake !== false);
const { density, rects } = packAtlas(prims);

const byMat = new Map<string, { positions: number[]; uv1: number[]; indices: number[] }>();
prims.forEach((p, i) => {
  const g = boxWithLightmapUV(p, rects[i]);
  const o = byMat.get(p.mat) ?? { positions: [], uv1: [], indices: [] };
  const base = o.positions.length / 3;
  const r4 = (n: number) => Math.round(n * 1e5) / 1e5;
  o.positions.push(...Array.from(g.attributes.position.array, r4));
  o.uv1.push(...Array.from(g.attributes.uv1.array, (n) => Math.round(n * 1e7) / 1e7));
  o.indices.push(...Array.from(g.index!.array, (n) => n + base));
  byMat.set(p.mat, o);
});

mkdirSync('scripts/out', { recursive: true });
writeFileSync(
  'scripts/out/bake.json',
  JSON.stringify({ atlas: ATLAS, density, albedo: BAKE_ALBEDO, lights: BAKE_LIGHTS, objects: [...byMat].map(([mat, o]) => ({ mat, ...o })), props: PROPS, occluders: OCCLUDERS }),
);
console.log(`${prims.length} boxes, ${byMat.size} materials, ${density.toFixed(1)} px/m in a ${ATLAS}px atlas`);
