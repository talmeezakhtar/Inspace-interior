import { useFrame } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import { tour } from '../lib/store';

type V3 = [number, number, number];

/** Architect's plan labels shown on the opening floor plan only. */
export const ROOMS: { name: string; dims?: string; at: V3 }[] = [
  { name: 'Living', dims: '7.9 × 5.9 m', at: [-4.3, 0.05, 3] },
  { name: 'Dining', dims: '7.0 × 5.9 m', at: [4.5, 0.05, 3] },
  { name: 'Kitchen', dims: '6.8 × 5.9 m', at: [4.5, 0.05, -3] },
  { name: 'Bedroom', dims: '8.8 × 5.9 m', at: [-3.6, 0.05, -3] },
  { name: 'Entrance', at: [-1, 0.05, 7.6] },
];

/** DOM labels live in the overlay; this registry lets the canvas position them each frame. */
export const tagEls: (HTMLElement | null)[] = [];

const v = new Vector3();

export function PlanTags() {
  useFrame(({ camera, size }) => {
    const o = 1 - MathUtils.smoothstep(tour.st, 0.02, 0.3);
    ROOMS.forEach((r, k) => {
      const el = tagEls[k];
      if (!el) return;
      el.style.opacity = String(o);
      if (o <= 0) return;
      v.set(...r.at).project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
    });
  });
  return null;
}
