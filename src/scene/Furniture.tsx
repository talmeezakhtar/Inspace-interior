import { RoundedBox, useGLTF } from '@react-three/drei';
import { forwardRef, useMemo, useEffect } from 'react';
import { ExtrudeGeometry, Shape, type Group, type Material, type Mesh, type MeshStandardMaterial } from 'three';
import { PROPS } from '../data/layout';
import { useUI } from '../lib/store';
import { CabinetHandle } from './Hardware';
import { M } from './materials';
import { tintFor } from './textures';

type V3 = [number, number, number];
const ids = [...new Set(PROPS.map((p) => p.id))];
ids.forEach((id) => useGLTF.preload(`/models/${id}.glb`));

/** One downloaded CC0 model from Poly Haven, lit to sit with the baked room. */
function Prop({ id, p, rotY = 0, scale = 1 }: { id: string; p: V3; rotY?: number; scale?: number }) {
  const { scene } = useGLTF(`/models/${id}.glb`);
  const baked = useUI((s) => s.baked);
  const clone = useMemo(() => scene.clone(true), [scene]);
  useEffect(() => {
    clone.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      m.castShadow = m.receiveShadow = true;
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((mt: Material) => ((mt as MeshStandardMaterial).envMapIntensity = baked ? 2.2 : 1));
    });
  }, [clone, baked]);
  return <primitive object={clone} position={p} rotation-y={rotY} scale={scale} />;
}

export function Props() {
  return <>{PROPS.map((p, i) => <Prop key={i} {...p} />)}</>;
}

/**
 * Modern three-seater in black woven fabric: a deep plinth on slim legs, a solid back frame (so
 * nothing shows through from behind), three seat and three back cushions with real gaps, wide arms.
 * Faces -x, towards the TV wall.
 */
export function Sofa() {
  return (
    <group position={[-3.6, 0, 3]}>
      {[-1.15, 1.15].flatMap((z) => [-0.4, 0.4].map((x) => (
        <mesh key={`${x}${z}`} position={[x, 0.04, z]} castShadow material={M.frame}>
          <cylinderGeometry args={[0.018, 0.014, 0.08, 12]} />
        </mesh>
      )))}
      <RoundedBox args={[1.05, 0.22, 2.7]} radius={0.035} smoothness={3} position={[0, 0.19, 0]} castShadow receiveShadow material={M.sofa} />
      <RoundedBox args={[0.22, 0.62, 2.7]} radius={0.05} smoothness={4} position={[0.415, 0.6, 0]} castShadow receiveShadow material={M.sofa} />
      {[-0.86, 0, 0.86].map((z) => (
        <RoundedBox key={`s${z}`} args={[0.72, 0.2, 0.84]} radius={0.06} smoothness={4} position={[-0.14, 0.4, z]} castShadow receiveShadow material={M.sofa} />
      ))}
      {[-0.86, 0, 0.86].map((z) => (
        <RoundedBox key={`b${z}`} args={[0.26, 0.5, 0.84]} radius={0.09} smoothness={4} position={[0.2, 0.7, z]} rotation-z={-0.12} castShadow receiveShadow material={M.sofa} />
      ))}
      {[-1.43, 1.43].map((z) => (
        <RoundedBox key={`a${z}`} args={[1.05, 0.5, 0.2]} radius={0.07} smoothness={4} position={[0, 0.43, z]} castShadow receiveShadow material={M.sofa} />
      ))}
      <RoundedBox args={[0.6, 0.03, 0.5]} radius={0.012} smoothness={2} position={[-0.1, 0.515, 1.05]} rotation-y={0.3} castShadow material={M.throwBlanket} />
    </group>
  );
}

/** Bed dressing on the baked base: mattress, duvet with a turned-down fold, pillows, padded headboard. */
export function Bed() {
  return (
    <group>
      <RoundedBox args={[2.0, 0.22, 1.75]} radius={0.05} smoothness={4} position={[-6.8, 0.51, -2.6]} castShadow receiveShadow material={M.linen} />
      <RoundedBox args={[1.55, 0.07, 1.86]} radius={0.03} smoothness={3} position={[-6.48, 0.64, -2.6]} castShadow receiveShadow material={M.duvet} />
      <mesh position={[-7.24, 0.66, -2.6]} rotation-x={Math.PI / 2} castShadow material={M.duvet}>
        <capsuleGeometry args={[0.045, 1.76, 6, 16]} />
      </mesh>
      {[-3.02, -2.18].map((z) => (
        <RoundedBox key={z} args={[0.4, 0.15, 0.72]} radius={0.07} smoothness={5} position={[-7.5, 0.72, z]} rotation-z={0.28} castShadow receiveShadow material={M.linen} />
      ))}
      <RoundedBox args={[0.5, 0.06, 1.9]} radius={0.02} smoothness={2} position={[-5.95, 0.665, -2.6]} castShadow material={M.throwBlanket} />
      {[-3.25, -2.6, -1.95].map((z) => (
        <RoundedBox key={`h${z}`} args={[0.07, 0.86, 0.6]} radius={0.03} smoothness={3} position={[-7.8, 0.98, z]} castShadow receiveShadow material={M.fabric} />
      ))}
    </group>
  );
}

/** A garment seen side-on on its hanger: shoulders, body, a little flare at the hem. */
function useGarment(length: number) {
  return useMemo(() => {
    const s = new Shape();
    const w = 0.2;
    s.moveTo(0, 0);
    s.quadraticCurveTo(w * 0.7, -0.02, w, -0.09);
    s.lineTo(w * 1.08, -length);
    s.lineTo(-w * 1.08, -length);
    s.lineTo(-w, -0.09);
    s.quadraticCurveTo(-w * 0.7, -0.02, 0, 0);
    return new ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3 });
  }, [length]);
}

const CLOTHES = ['#2f3a4a', '#d9d2c4', '#7a3f2e', '#4d5a46', '#1d1d1f', '#c7b299'];

/** The open bay of the wardrobe: hanging rail with clothes, folded stacks, the safe, an LED strip. */
export function WardrobeInterior() {
  const short = useGarment(0.95);
  const long = useGarment(1.45);
  // Each garment: the scanned linen, tinted to its colour.
  const cloth = useMemo(() => CLOTHES.map((c) => Object.assign(M.linen.clone(), { color: tintFor('rough_linen', c) })), []);
  return (
    <group>
      <mesh position={[-7.015, 2.3, -5.62]} rotation-z={Math.PI / 2} material={M.steel} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 1.06, 12]} />
      </mesh>
      {CLOTHES.map((_, i) => {
        const x = -7.43 + i * 0.15;
        return (
          <group key={i} position={[x, 2.27, -5.62]} rotation-y={Math.PI / 2 + (i % 2 ? 0.05 : -0.05)}>
            <mesh position={[0, 0.035, 0]} material={M.steel}>
              <torusGeometry args={[0.018, 0.003, 6, 16, Math.PI * 1.3]} />
            </mesh>
            <mesh geometry={i === 2 || i === 5 ? long : short} position={[0, 0, -0.024]} material={cloth[i]} castShadow />
          </group>
        );
      })}
      {[1.33, 1.88].flatMap((y, k) =>
        [0, 1, 2].map((j) => (
          <RoundedBox key={`f${k}${j}`} args={[0.36, 0.07, 0.34]} radius={0.025} smoothness={3} position={[-6.13 + (k ? 0.42 : 0.4), y + 0.05 + j * 0.072, -5.6]} material={cloth[(j + k * 2) % cloth.length]} castShadow />
        )),
      )}
      <RoundedBox args={[0.42, 0.24, 0.36]} radius={0.02} smoothness={2} position={[-5.95, 2.45, -5.62]} material={M.throwBlanket} castShadow />
      <mesh position={[-6.5, 2.645, -5.4]} material={M.led}>
        <boxGeometry args={[2.1, 0.012, 0.02]} />
      </mesh>
    </group>
  );
}

/**
 * The island's top drawer as a real drawer: front, white box on steel runners, and a wooden cutlery
 * organiser with spoons, forks and knives. Slides out towards the camera.
 */
export const KitchenDrawer = forwardRef<Group>(function KitchenDrawer(_, ref) {
  const utensils = useMemo(() => {
    const out: { x: number; kind: 'spoon' | 'fork' | 'knife'; dx: number }[] = [];
    [-0.3, -0.15, 0, 0.15, 0.3].forEach((x, slot) => [-0.02, 0.02].forEach((dx) => out.push({ x, dx, kind: (['spoon', 'fork', 'knife', 'spoon', 'fork'] as const)[slot] })));
    return out;
  }, []);
  return (
    <group ref={ref} position={[4.5, 0.62, -2.09]}>
      <mesh castShadow receiveShadow material={M.laminate}>
        <boxGeometry args={[0.9, 0.26, 0.03]} />
      </mesh>
      <CabinetHandle position={[0, 0.06, 0.015]} length={0.22} />
      {[-0.42, 0.42].map((x) => (
        <group key={x}>
          <mesh position={[x, -0.02, -0.245]} material={M.interior} castShadow receiveShadow>
            <boxGeometry args={[0.015, 0.2, 0.46]} />
          </mesh>
          <mesh position={[x + Math.sign(x) * 0.013, -0.06, -0.245]} material={M.brushed}>
            <boxGeometry args={[0.01, 0.035, 0.46]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.02, -0.47]} material={M.interior}><boxGeometry args={[0.84, 0.2, 0.015]} /></mesh>
      <mesh position={[0, -0.116, -0.245]} material={M.interior} receiveShadow><boxGeometry args={[0.84, 0.012, 0.46]} /></mesh>
      <mesh position={[0, -0.105, -0.245]} material={M.oakTray} receiveShadow><boxGeometry args={[0.78, 0.01, 0.42]} /></mesh>
      {[-0.375, -0.225, -0.075, 0.075, 0.225, 0.375].map((x) => (
        <mesh key={x} position={[x, -0.075, -0.245]} material={M.oakTray} castShadow><boxGeometry args={[0.008, 0.05, 0.42]} /></mesh>
      ))}
      {utensils.map((u, i) => (
        <group key={i} position={[u.x + u.dx, -0.093, -0.23]}>
          <mesh rotation-x={Math.PI / 2} material={M.steel}>
            <capsuleGeometry args={[0.0045, 0.17, 4, 8]} />
          </mesh>
          <mesh position={[0, 0, 0.11]} scale={u.kind === 'knife' ? [0.6, 0.25, 2.4] : u.kind === 'fork' ? [1.2, 0.25, 1.6] : [1.4, 0.45, 1.8]} material={M.steel}>
            <sphereGeometry args={[0.012, 12, 8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
});

/** Static drawer fronts below the moving one, a hob, and a sink with its tap. */
export function KitchenFixtures() {
  return (
    <group>
      {[0.335, 0.115].map((y) => (
        <group key={y} position={[4.5, y, -2.085]}>
          <mesh castShadow receiveShadow material={M.laminate}><boxGeometry args={[0.9, y > 0.2 ? 0.26 : 0.18, 0.03]} /></mesh>
          <CabinetHandle position={[0, y > 0.2 ? 0.08 : 0.05, 0.015]} length={0.22} />
        </group>
      ))}
      <group position={[2.25, 0.905, -5.6]}>
        <mesh material={M.blackGlass} receiveShadow><boxGeometry args={[0.6, 0.008, 0.5]} /></mesh>
        {[[-0.14, -0.11, 0.07], [0.14, -0.11, 0.05], [-0.14, 0.11, 0.05], [0.14, 0.11, 0.07]].map(([x, z, r], i) => (
          <mesh key={i} position={[x, 0.006, z]} rotation-x={Math.PI / 2} material={M.brushed}>
            <torusGeometry args={[r, 0.003, 6, 40]} />
          </mesh>
        ))}
      </group>
      <group position={[4.5, 0.902, -5.62]}>
        <mesh material={M.steel} receiveShadow><boxGeometry args={[0.8, 0.006, 0.46]} /></mesh>
        <mesh position={[0, 0.002, 0]} material={M.dark}><boxGeometry args={[0.7, 0.004, 0.36]} /></mesh>
        <mesh position={[0, 0.16, -0.2]} material={M.steel} castShadow><cylinderGeometry args={[0.015, 0.018, 0.32, 16]} /></mesh>
        <mesh position={[0, 0.32, -0.12]} rotation-y={Math.PI / 2} material={M.steel} castShadow>
          <torusGeometry args={[0.08, 0.013, 10, 24, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
}
