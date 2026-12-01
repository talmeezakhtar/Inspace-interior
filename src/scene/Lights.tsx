import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { MathUtils, Object3D, Vector3, type DirectionalLight, type HemisphereLight, type SpotLight } from 'three';
import { STOPS } from '../data/tour';
import { tour, useUI } from '../lib/store';
import { isCompact } from '../lib/viewport';

const DETAIL = STOPS.map((s, i) => ({ s, i })).filter(({ s }) => s.kind === 'detail');

/**
 * Dusk lighting plus a product spotlight. Near a close-up stop the room dims and a warm key
 * light picks out the product, like a showroom display.
 */
export function Lights() {
  const compact = useUI((s) => isCompact(s.vclass));
  const hemi = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const spot = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  const tmp = useMemo(() => new Vector3(), []);

  useFrame(() => {
    const t = tour.st;
    let best = DETAIL[0], m = 0;
    for (const d of DETAIL) {
      const k = Math.max(0, 1 - Math.abs(t - d.i) * 1.5);
      if (k > m) (m = k), (best = d);
    }
    m = MathUtils.smoothstep(m, 0, 1);
    // Once the lightmap is in, the baked light does the work; realtime lights only fill in for
    // moving parts (doors, hardware) and keep live shadows.
    const baked = useUI.getState().baked;
    hemi.current!.intensity = (baked ? 0.12 : 0.55) * (1 - 0.55 * m);
    sun.current!.intensity = (baked ? 0.8 : 2.2) * (1 - 0.5 * m);
    const s = spot.current!;
    s.intensity = 14 * m;
    s.visible = m > 0.01;
    if (s.visible) {
      target.position.set(...best.s.target);
      tmp.set(...best.s.dir).normalize().multiplyScalar(1.4).add(target.position);
      s.position.set(tmp.x + 0.5, tmp.y + 1.1, tmp.z);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={['#7d8db0', '#3a2a1e', 0.55]} />
      <directionalLight
        ref={sun}
        position={[-14, 9, -6]}
        intensity={2.2}
        color="#ffb27a"
        castShadow
        shadow-mapSize={compact ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <directionalLight position={[10, 12, 14]} intensity={0.35} color="#9fb2d9" />
      <primitive object={target} />
      <spotLight ref={spot} target={target} color="#ffe2bf" angle={0.55} penumbra={0.85} distance={6} decay={2} intensity={0} />
    </>
  );
}
