import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import { LatheGeometry, Vector2 } from 'three';
import { M } from './materials';

type V3 = [number, number, number];

/** Lathe profile for the Tattva Bamboo pull: a cane with swollen nodes and a groove at each joint. */
function bambooProfile(length: number) {
  const pts: Vector2[] = [];
  const N = 260;
  const nodes = [-0.36, -0.18, 0, 0.18, 0.36].map((n) => n * length);
  for (let i = 0; i <= N; i++) {
    const y = -length / 2 + (i / N) * length;
    const end = Math.min(1, (length / 2 - Math.abs(y)) / 0.012);
    let r = 0.0105 + 0.0008 * Math.sin((y / length) * 9);
    for (const n of nodes) {
      const d = Math.abs(y - n);
      if (d < 0.012) r += 0.0042 * Math.cos((d / 0.012) * (Math.PI / 2)) ** 2;
      if (d < 0.0018) r -= 0.0022;
    }
    pts.push(new Vector2(Math.max(0.0005, r * Math.sqrt(Math.max(0, end))), y));
  }
  return pts;
}

/** Tattva Designer Series "Bamboo" pull, mounted on standoffs. Axis vertical, faces +z. */
export function TattvaBamboo({ position, length = 1.0, flip = false }: { position: V3; length?: number; flip?: boolean }) {
  const geo = useMemo(() => new LatheGeometry(bambooProfile(length), 40), [length]);
  const s = flip ? -1 : 1;
  return (
    <group position={position} rotation-y={flip ? Math.PI : 0}>
      <mesh geometry={geo} position-z={0.062} castShadow material={M.pull} />
      {[-0.32, 0.32].map((y) => (
        <mesh key={y} position={[0, y * length, 0.031]} rotation-x={Math.PI / 2} castShadow material={M.pull}>
          <cylinderGeometry args={[0.0065, 0.008, 0.062, 20]} />
        </mesh>
      ))}
      {/* tiny leaf at the upper node, as on the catalogue piece */}
      <mesh position={[0.012 * s, 0.2 * length, 0.064]} rotation={[0, 0, -0.7]} scale={[1, 2.6, 0.35]} material={M.pull}>
        <sphereGeometry args={[0.006, 16, 12]} />
      </mesh>
    </group>
  );
}

/** Smart lock in the style of the YDME100NxT: tall gloss body, keypad, fingerprint reader, lever. */
export function SmartLock({ position }: { position: V3 }) {
  const keys: V3[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) keys.push([(c - 1) * 0.017, 0.135 - r * 0.021, 0.0125]);
  return (
    <group position={position}>
      <RoundedBox args={[0.068, 0.36, 0.024]} radius={0.009} smoothness={4} position-z={0.012} castShadow material={M.lockBody} />
      {keys.map((p, k) => (
        <mesh key={k} position={[p[0], p[1], p[2] + 0.0125]} material={M.keypad}>
          <circleGeometry args={[0.0042, 20]} />
        </mesh>
      ))}
      {/* fingerprint reader + lever pivot */}
      <mesh position={[0, -0.005, 0.0252]} material={M.finger}>
        <ringGeometry args={[0.0095, 0.0115, 40]} />
      </mesh>
      <mesh position={[0, -0.005, 0.0251]} material={M.dark}>
        <circleGeometry args={[0.0094, 32]} />
      </mesh>
      <mesh position={[0, -0.055, 0.034]} rotation-x={Math.PI / 2} castShadow material={M.lockLever}>
        <cylinderGeometry args={[0.012, 0.012, 0.022, 32]} />
      </mesh>
      <RoundedBox args={[0.15, 0.022, 0.016]} radius={0.006} smoothness={3} position={[-0.075, -0.055, 0.046]} castShadow material={M.lockLever} />
      <mesh position={[0, -0.135, 0.0251]} material={M.lockLever}>
        <circleGeometry args={[0.006, 24]} />
      </mesh>
    </group>
  );
}

/** Classical bar cabinet handle on two posts. Lies along x, faces +z. */
export function CabinetHandle({ position, length = 0.16 }: { position: V3; length?: number }) {
  return (
    <group position={position}>
      <mesh position-z={0.026} rotation-z={Math.PI / 2} castShadow material={M.cabinet}>
        <capsuleGeometry args={[0.0058, length, 6, 18]} />
      </mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[(k * length) / 2.6, 0, 0.012]} rotation-x={Math.PI / 2} material={M.cabinet}>
          <cylinderGeometry args={[0.0045, 0.0062, 0.026, 16]} />
        </mesh>
      ))}
    </group>
  );
}

/** Voltec V204-style knob: metal cup with a Corian face. Faces +z. */
export function VoltecKnob({ position }: { position: V3 }) {
  const geo = useMemo(
    () =>
      new LatheGeometry(
        [
          new Vector2(0.0001, 0),
          new Vector2(0.008, 0),
          new Vector2(0.0075, 0.012),
          new Vector2(0.0165, 0.022),
          new Vector2(0.0172, 0.028),
          new Vector2(0.0135, 0.0295),
          new Vector2(0.0001, 0.0295),
        ],
        40,
      ),
    [],
  );
  return (
    <group position={position}>
      <mesh geometry={geo} rotation-x={Math.PI / 2} castShadow material={M.knob} />
      <mesh position-z={0.0297} material={M.corian}>
        <circleGeometry args={[0.0128, 40]} />
      </mesh>
    </group>
  );
}

/** Biometric safe, after the YFF/420/FG2. Front faces +z. */
export function Safe({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <RoundedBox args={[0.42, 0.42, 0.36]} radius={0.012} smoothness={3} castShadow material={M.safe} />
      <mesh position={[0.1, 0.06, 0.181]} material={M.keypad}>
        <planeGeometry args={[0.1, 0.06]} />
      </mesh>
      <mesh position={[0.1, -0.03, 0.181]} material={M.finger}>
        <ringGeometry args={[0.012, 0.015, 32]} />
      </mesh>
      <mesh position={[-0.08, 0, 0.195]} rotation-x={Math.PI / 2} material={M.lockLever}>
        <cylinderGeometry args={[0.035, 0.035, 0.025, 32]} />
      </mesh>
    </group>
  );
}
