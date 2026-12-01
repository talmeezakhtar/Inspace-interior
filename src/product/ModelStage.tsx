import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { AgXToneMapping, type Group } from 'three';
import { productById } from '../data/products';
import { reducedMotion } from '../lib/viewport';
import { M, applyFinish } from '../scene/materials';
import { Model } from '../sections/HardwareWall';

/**
 * The modelled pieces in 3D, with their own finish moves: the Voltec knob spins a full turn, the
 * Tattva pull swings on its standoffs, the lock and safe wake their keypads, handles turn to the light.
 */
function Rig({ id, finish }: { id: string; finish?: string }) {
  const g = useRef<Group>(null);
  const t0 = useRef(-10);
  const first = useRef(true);
  useEffect(() => {
    const p = productById[id];
    if (finish && p && p.target !== 'none') applyFinish(p.target, finish);
    if (first.current) return void (first.current = false);
    if (!reducedMotion()) t0.current = performance.now() / 1000;
  }, [id, finish]);
  useFrame(() => {
    const k = Math.min(1, (performance.now() / 1000 - t0.current) / 1.4);
    const e = 1 - Math.pow(1 - k, 3);
    const grp = g.current!;
    grp.rotation.set(0, 0, 0);
    if (k < 1) {
      if (id === 'voltec-v204') grp.rotation.z = e * Math.PI * 2;
      else if (id === 'tattva-bamboo') grp.rotation.z = Math.sin(k * 14) * 0.12 * (1 - k);
      else grp.rotation.y = Math.sin(k * Math.PI) * 0.6;
    }
    const wake = id === 'ydme100nxt' || id === 'safe' ? (k < 1 ? Math.sin(k * Math.PI) : 0) : 0;
    M.keypad.emissiveIntensity = 1.2 + wake * 3;
    M.finger.emissiveIntensity = 1 + wake * 2.5;
  });
  return (
    <group ref={g}>
      <Model id={id} />
    </group>
  );
}

export function ModelStage({ id, finish }: { id: string; finish?: string }) {
  return (
    <div className="model-stage" data-cursor="Drag">
      <Canvas dpr={[1, 2]} camera={{ position: [0.55, 0.15, 1.25], fov: 32 }} onCreated={({ gl }) => (gl.toneMapping = AgXToneMapping)}>
        <ambientLight intensity={0.35} />
        <directionalLight position={[1, 2, 2]} intensity={2.2} color="#ffe6c8" />
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={3} color="#ffe1bd" position={[-2, 2, 2]} scale={[3, 2, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#bccbe8" position={[2, 0, 2]} scale={[2, 3, 1]} />
          <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 3, -1]} scale={2} />
        </Environment>
        <Rig id={id} finish={finish} />
        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.8} />
      </Canvas>
    </div>
  );
}
