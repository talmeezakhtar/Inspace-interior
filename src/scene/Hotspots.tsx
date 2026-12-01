import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { PRODUCTS } from '../data/products';
import { STOPS } from '../data/tour';
import { tour, useUI } from '../lib/store';

/** DOM hotspots live in the overlay; this registry lets the canvas place them each frame. */
export const hotEls: (HTMLElement | null)[] = [];
const v = new Vector3();

export function Hotspots() {
  useFrame(({ camera, size }) => {
    const active = useUI.getState().active;
    const stop = active >= 0 ? STOPS[active].id : '';
    const settled = Math.abs(tour.st - active) < 0.12;
    PRODUCTS.forEach((p, k) => {
      const el = hotEls[k];
      if (!el) return;
      v.set(...p.at).project(camera);
      const on = settled && p.show.includes(stop) && v.z < 1 && Math.abs(v.x) < 0.96 && Math.abs(v.y) < 0.92;
      if (el.dataset.on !== String(on)) el.dataset.on = String(on);
      if (on) el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
    });
  });
  return null;
}
