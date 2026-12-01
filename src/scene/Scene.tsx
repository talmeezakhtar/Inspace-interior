import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { AgXToneMapping } from 'three';
import { useUI } from '../lib/store';
import { isCompact } from '../lib/viewport';
import { CameraRig } from './CameraRig';
import { Hotspots } from './Hotspots';
import { House } from './House';
import { Lights } from './Lights';
import { PlanTags } from './PlanTags';
import { Snapshot } from './Snapshot';

const BG = '#16120f';

/** `live` false pauses rendering (the tour is scrolled out of view), so the sections below scroll smoothly. */
export function Scene({ live = true }: { live?: boolean }) {
  const compact = useUI((s) => isCompact(s.vclass));
  const top = compact ? 1.5 : 2;
  // Drop resolution on devices that can't hold the frame rate, raise it again when they can.
  const [dpr, setDpr] = useState(top);
  const setSceneOk = useUI((s) => s.setSceneOk);
  return (
    <Canvas
      className="scene"
      shadows="percentage"
      dpr={dpr}
      frameloop={live ? 'always' : 'never'}
      camera={{ position: [0, 30, 0.5], fov: 40, near: 0.05, far: 200 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={(state) => {
        const { gl } = state;
        if (import.meta.env.DEV) Object.assign(window, { __r3f: state });
        gl.toneMapping = AgXToneMapping;
        gl.toneMappingExposure = 1.15;
        requestAnimationFrame(setSceneOk);
      }}
    >
      <PerformanceMonitor flipflops={3} onDecline={() => setDpr(1)} onIncline={() => setDpr(top)} onFallback={() => setDpr(1)} />
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 32, 80]} />

      <Lights />

      {/* Reflections without downloading an HDRI */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} color="#ffcf9a" position={[-6, 4, -6]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1} color="#8fa6d6" position={[6, 6, 8]} scale={[10, 6, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, 10, 0]} scale={6} />
      </Environment>

      <House />
      <CameraRig />
      <PlanTags />
      <Hotspots />
      <Snapshot />
    </Canvas>
  );
}
