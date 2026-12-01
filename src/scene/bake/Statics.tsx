import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useState } from 'react';
import { FileLoader, SRGBColorSpace, TextureLoader, type Material, type MeshStandardMaterial, type Texture } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildLayout, type Group, type Prim } from '../../data/layout';
import { useUI } from '../../lib/store';
import { isCompact } from '../../lib/viewport';
import { liftForBake, M } from '../materials';
import { boxWithLightmapUV, packAtlas } from './geometry';

const ALL = buildLayout();
const BAKED = ALL.filter((p) => p.bake !== false);
const mat = (k: string) => (M as unknown as Record<string, MeshStandardMaterial>)[k];

/** Brightness trim on top of the physically matched lightmap intensity. */
const EXPOSURE = 1.0;

let atlas: ReturnType<typeof packAtlas> | null = null;
const rectsFor = (p: Prim) => {
  atlas ??= packAtlas(BAKED);
  return atlas.rects[BAKED.indexOf(p)];
};

/** Lightmapped copies of the shared materials; finish swaps on M are mirrored onto them each frame. */
const clones = new Map<string, MeshStandardMaterial>();
function bakedMaterial(key: string, map: Texture, scale: number) {
  let c = clones.get(key);
  if (!c) {
    c = mat(key).clone();
    c.lightMap = map;
    c.lightMapIntensity = (Math.PI / scale) * EXPOSURE;
    c.envMapIntensity = 0.35;
    clones.set(key, c);
  }
  return c;
}

export function useLightmap() {
  const compact = useUI((s) => isCompact(s.vclass));
  const setBaked = useUI((s) => s.setBaked);
  const [lm, setLm] = useState<{ map: Texture; scale: number } | null>(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).has('nobake')) return; // debug: realtime lighting only
    const fl = new FileLoader();
    fl.setResponseType('json');
    fl.load(
      '/bake/lightmap.json',
      (j) => {
        const { scale, size } = j as unknown as { scale: number; size: number };
        new TextureLoader().load(`/bake/lightmap-${compact ? size / 2 : size}.jpg`, (t) => {
          t.colorSpace = SRGBColorSpace;
          t.channel = 1;
          t.anisotropy = 4;
          setLm({ map: t, scale });
          liftForBake();
          setBaked();
        });
      },
      undefined,
      () => {}, // not baked yet: realtime lighting only
    );
    // Load once; the phone/desktop choice is made at first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return lm;
}

/** Keeps lightmapped clones in step with finish swaps and fades on the shared materials. */
export function SyncBaked() {
  useFrame(() => {
    for (const [key, c] of clones) {
      const b = mat(key);
      c.color.copy(b.color);
      if (c.map !== b.map || c.normalMap !== b.normalMap || c.roughnessMap !== b.roughnessMap) {
        c.map = b.map;
        c.normalMap = b.normalMap;
        c.roughnessMap = b.roughnessMap;
        c.normalScale.copy(b.normalScale);
        c.needsUpdate = true;
      }
      c.roughness = b.roughness;
      c.metalness = b.metalness;
      c.opacity = b.opacity;
    }
  });
  return null;
}

/** Static boxes of one group: merged per material with the lightmap, or plain meshes before the bake loads. */
export function Statics({ group, lm }: { group: Group; lm: { map: Texture; scale: number } | null }) {
  const prims = useMemo(() => ALL.filter((p) => p.group === group), [group]);
  const merged = useMemo(() => {
    if (!lm) return [];
    const byMat = new Map<string, Prim[]>();
    for (const p of prims) if (p.bake !== false) byMat.set(p.mat, [...(byMat.get(p.mat) ?? []), p]);
    return [...byMat].map(([key, ps]) => ({
      key,
      geo: mergeGeometries(ps.map((p) => boxWithLightmapUV(p, rectsFor(p)))),
      material: bakedMaterial(key, lm.map, lm.scale) as Material,
    }));
  }, [lm, prims]);
  useEffect(() => () => merged.forEach((m) => m.geo.dispose()), [merged]);

  return (
    <>
      {lm
        ? merged.map((m) => <mesh key={m.key} geometry={m.geo} material={m.material} castShadow receiveShadow />)
        : prims
            .filter((p) => p.bake !== false)
            .map((p, i) => (
              <mesh key={i} position={p.p} material={mat(p.mat)} castShadow receiveShadow>
                <boxGeometry args={p.s} />
              </mesh>
            ))}
      {prims
        .filter((p) => p.bake === false)
        .map((p, i) => (
          <mesh key={`n${i}`} position={p.p} material={mat(p.mat)}>
            <boxGeometry args={p.s} />
          </mesh>
        ))}
    </>
  );
}
