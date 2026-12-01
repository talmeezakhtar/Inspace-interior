/** Layout is chosen by aspect ratio, not width alone, because the 3D framing depends on it. */
export type VClass = 'tall' | 'portrait' | 'standard' | 'wide' | 'ultra';

export function classify(w: number, h: number): VClass {
  const a = w / h;
  if (a < 0.6) return 'tall';
  if (a < 0.9) return 'portrait';
  if (a < 1.9) return 'standard';
  if (a < 2.5) return 'wide';
  return 'ultra';
}

export const isCompact = (c: VClass) => c === 'tall' || c === 'portrait';

/**
 * Where the 3D subject sits on screen for each class.
 * fov: base vertical field of view. fx/fy: share of the screen the subject may fill.
 * sx/sy: how far the subject is pushed off-centre (fraction of the screen) to clear the copy.
 * Positive sx = subject moves left (copy on the right). Positive sy = subject moves up (copy below).
 */
export interface Frame { fov: number; fx: number; fy: number; sx: number; sy: number }

export const FRAMES: Record<VClass, Frame> = {
  tall: { fov: 58, fx: 0.92, fy: 0.5, sx: 0, sy: 0.19 },
  portrait: { fov: 50, fx: 0.88, fy: 0.56, sx: 0, sy: 0.17 },
  standard: { fov: 40, fx: 0.56, fy: 0.8, sx: 0.18, sy: 0 },
  wide: { fov: 34, fx: 0.56, fy: 0.84, sx: -0.18, sy: 0 },
  ultra: { fov: 30, fx: 0.5, fy: 0.84, sx: -0.2, sy: 0 },
};

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
