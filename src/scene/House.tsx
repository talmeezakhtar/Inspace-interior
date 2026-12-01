import { useFrame } from '@react-three/fiber';
import { Suspense, useState, useRef, type ReactNode } from 'react';
import { MathUtils, type Group, type Material, type PointLight } from 'three';
import { BAKE_LIGHTS } from '../data/layout';
import { IDX } from '../data/tour';
import { tour } from '../lib/store';
import { Bed, KitchenDrawer, KitchenFixtures, Props, Sofa, WardrobeInterior } from './Furniture';
import { CabinetHandle, Safe, SmartLock, TattvaBamboo, VoltecKnob } from './Hardware';
import { SyncBaked, Statics, useLightmap } from './bake/Statics';
import { applyDefaults, M } from './materials';

/**
 * Grey-box villa with real product models and procedural material textures. Same layout and
 * animation hooks the Blender model will use. House: x -8…8, z -6…6, front door faces +z.
 * Animations are keyed to stop ids (IDX) so adding or reordering stops keeps them in sync.
 */

type V3 = [number, number, number];
const B = ({ p, s, m, children }: { p: V3; s: V3; m: Material; children?: ReactNode }) => (
  <mesh position={p} castShadow receiveShadow material={m}>
    <boxGeometry args={s} />
    {children}
  </mesh>
);

const smooth = (a: number, b: number, x: number) => MathUtils.smoothstep(x, a, b);

export function House() {
  useState(applyDefaults);
  const lm = useLightmap();
  const baked = !!lm;
  const walls = useRef<Group>(null);
  const furniture = useRef<Group>(null);
  const roof = useRef<Group>(null);
  const door = useRef<Group>(null);
  const drawer = useRef<Group>(null);
  const wardrobeLight = useRef<PointLight>(null);
  const shutterA = useRef<Group>(null);
  const shutterB = useRef<Group>(null);
  const cut = useRef<Group>(null);
  const layers = useRef<Group>(null);
  const lights = useRef<PointLight[]>([]);

  useFrame(() => {
    const t = tour.st;
    const E = IDX.entrance, HW = IDX.hardware, K = IDX.kitchen, BR = IDX.bedroom;

    const build = smooth(0.08, 0.75, t);
    walls.current!.scale.y = MathUtils.lerp(0.012, 1, build);
    furniture.current!.scale.y = Math.max(0.001, smooth(0.45, 0.9, t));
    const roofIn = smooth(0.7, 1, t);
    const roofOut = smooth(BR + 1.35, BR + 1.85, t);
    roof.current!.visible = roofIn > 0.001 && roofOut < 0.999;
    roof.current!.position.y = (1 - roofIn) * 3;
    M.roof.opacity = roofIn * (1 - roofOut);
    M.glass.emissiveIntensity = 0.1 + smooth(0.6, 1, t) * 0.5;
    lights.current.forEach((l) => (l.intensity = smooth(0.6, 1, t) * (baked ? 2.2 : 9)));

    // The lock wakes as you walk up to it.
    const wake = smooth(E - 0.5, E - 0.05, t);
    M.keypad.emissiveIntensity = wake * 2.2;
    M.finger.emissiveIntensity = wake * 1.6 * (0.75 + 0.25 * Math.sin(performance.now() / 380));

    door.current!.rotation.y = smooth(HW + 0.12, HW + 0.42, t) * 1.45;
    drawer.current!.position.z = -2.09 + smooth(K - 0.45, K - 0.05, t) * 0.42;
    const wr = smooth(BR - 0.4, BR, t) * (1 - smooth(BR + 0.15, BR + 0.55, t)) * 1.7;
    shutterA.current!.rotation.y = -wr;
    shutterB.current!.rotation.y = wr;
    // The wardrobe's LED strip comes on as the doors open.
    const lit = wr / 1.7;
    M.led.emissiveIntensity = lit * 2.4;
    wardrobeLight.current!.intensity = lit * 2.5;

    const pull = smooth(BR + 0.15, BR + 0.65, t) * (1 - smooth(BR + 1.25, BR + 1.6, t));
    const explode = smooth(BR + 0.55, BR + 0.95, t) * (1 - smooth(BR + 1.2, BR + 1.45, t));
    cut.current!.visible = pull > 0.001;
    cut.current!.position.set(MathUtils.lerp(-7.05, -6.65, pull), MathUtils.lerp(1.38, 1.45, pull), MathUtils.lerp(-5.32, -4.6, pull));
    cut.current!.rotation.y = pull * 1.0;
    cut.current!.scale.setScalar(MathUtils.lerp(1, 0.6, pull));
    layers.current!.children.forEach((c, k) => {
      c.position.z = (k - 6) * (0.0016 + explode * 0.05);
      c.position.x = (k - 6) * explode * 0.028;
    });
  });

  return (
    <group>
      <SyncBaked />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.3} receiveShadow material={M.ground}>
        <planeGeometry args={[140, 140]} />
      </mesh>
      <Statics group="base" lm={lm} />

      <group ref={walls}>
        <Statics group="walls" lm={lm} />

        {/* Main door: veneer leaf with inlay grooves, Tattva Bamboo pulls, smart lock */}
        <group ref={door} position={[-1.6, 0, 6]}>
          <B p={[0.6, 1.25, 0]} s={[1.2, 2.5, 0.06]} m={M.door} />
          {[0.55, 1.95].map((y) => <B key={y} p={[0.6, y, 0.031]} s={[1.04, 0.008, 0.004]} m={M.dark} />)}
          <TattvaBamboo position={[0.72, 1.25, 0.03]} />
          <TattvaBamboo position={[0.72, 1.25, -0.03]} flip />
          <SmartLock position={[1.06, 1.08, 0.03]} />
          <B p={[1.06, 1.08, -0.042]} s={[0.06, 0.24, 0.024]} m={M.lockBody} />
        </group>
      </group>

      <group ref={furniture}>
        <Statics group="furniture" lm={lm} />

        {/* Half-round fluted panels either side of the veneer wall */}
        {[0.24, 5.14].flatMap((z0) =>
          Array.from({ length: 12 }, (_, k) => (
            <mesh key={`f${z0}-${k}`} position={[-7.87, 1.6, z0 + k * 0.052]} castShadow receiveShadow material={M.fluted}>
              <cylinderGeometry args={[0.025, 0.025, 3.2, 16]} />
            </mesh>
          )),
        )}

        {/* Kitchen hardware: antique bronze handles, Voltec knobs, island drawer */}
        {Array.from({ length: 10 }, (_, k) => <CabinetHandle key={`h${k}`} position={[1.62 + k * 0.64, 0.74, -5.28]} />)}
        {[2.15, 6.85].flatMap((x) => [-1, 1].map((k) => <VoltecKnob key={`kn${x}${k}`} position={[x + k * 0.08, 1.62, -5.52]} />))}
        <KitchenDrawer ref={drawer} />
        <KitchenFixtures />
        {/* Fill for the unbaked island drawers, so they match the lightmapped carcass. */}
        <pointLight position={[4.5, 1.1, -1.1]} color="#ffe2b0" intensity={7} distance={2.6} decay={2} />

        {/* Living and dining: modelled sofa, downloaded CC0 pieces (coffee table, armchair, table, chairs, decor) */}
        <Sofa />
        <Suspense fallback={null}>
          <Props />
        </Suspense>

        {/* Bedroom: bed dressing, the wardrobe's open bay with the safe on its own shelf, two opening shutters */}
        <Bed />
        <WardrobeInterior />
        <Safe position={[-5.95, 0.31, -5.6]} />
        <pointLight ref={wardrobeLight} position={[-6.5, 2.5, -5.45]} color="#ffe2b0" intensity={0} distance={2.6} decay={2} />
        {([['A', -7.6, 1], ['B', -5.4, -1]] as const).map(([k, x, dir]) => (
          <group key={k} ref={k === 'A' ? shutterA : shutterB} position={[x, 0, -5.32]}>
            {/* veneer outside, warm white laminate inside */}
            <mesh position={[dir * 0.55, 1.35, 0]} castShadow receiveShadow material={[M.wardrobe, M.wardrobe, M.wardrobe, M.wardrobe, M.wardrobe, M.interior]}>
              <boxGeometry args={[1.08, 2.66, 0.03]} />
            </mesh>
            <B p={[dir * 1.0, 1.35, 0.025]} s={[0.016, 0.6, 0.016]} m={M.pull} />
            {[0.3, 1.35, 2.4].map((y) => (
              <mesh key={y} position={[dir * 0.06, y, -0.03]} rotation-x={Math.PI / 2} material={M.brushed}>
                <cylinderGeometry args={[0.018, 0.018, 0.012, 16]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Cutaway: veneer face, seven hardwood plies with dark glue lines, veneer back */}
        <group ref={cut} visible={false}>
          <group ref={layers}>
            {Array.from({ length: 13 }, (_, k) => (
              <B
                key={`l${k}`}
                p={[0, 0, 0]}
                s={[1.08, 2.66, k % 2 ? 0.0012 : 0.0026]}
                m={k === 0 || k === 12 ? M.wardrobe : k % 2 ? M.glue : k % 4 === 0 ? M.core : M.core2}
              />
            ))}
          </group>
        </group>
      </group>

      {/* Roof slab: drops in as the plan becomes a house, fades for the dollhouse view */}
      <group ref={roof}>
        <Statics group="roof" lm={lm} />
      </group>

      {BAKE_LIGHTS.rooms.map((p, k) => (
        <pointLight key={k} ref={(l) => { if (l) lights.current[k] = l; }} position={p} color={BAKE_LIGHTS.roomColor} intensity={0} distance={12} decay={2} />
      ))}
    </group>
  );
}
