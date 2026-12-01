/**
 * Rough sheet counts for common jobs, for trade buyers who want a starting list. Sizes in feet;
 * standard 8 × 4 ft sheets (32 sq ft) with 10% for offcuts. The showroom checks every estimate.
 */
export type Job = 'wardrobe' | 'kitchen' | 'panel';
export interface Sizes { w: number; h: number; d: number }
export interface EstimateLine { slug: string; variant: string; qty: number; what: string }

const SHEET = 32;
const sheets = (sqft: number) => Math.max(1, Math.ceil((sqft * 1.1) / SHEET));

export function estimate(job: Job, { w, h, d }: Sizes, laminate: string): EstimateLine[] {
  if (job === 'wardrobe') {
    const shelves = Math.max(2, Math.round(h / 1.25) - 1);
    const carcass = 2 * h * d + 2 * w * d + shelves * w * d;
    return [
      { slug: 'bwp-plywood', variant: '18 mm', qty: sheets(carcass + w * h), what: 'Carcass, shelves and shutters' },
      { slug: 'bwp-plywood', variant: '6 mm', qty: sheets(w * h), what: 'Back panel' },
      { slug: 'hpl-laminates', variant: laminate, qty: sheets(w * h), what: 'Shutter faces' },
    ];
  }
  if (job === 'kitchen') {
    // w = running length; a base run 2.8 ft high and 2 ft deep with a partition every 2 ft
    const partitions = Math.ceil(w / 2) + 1;
    const carcass = 2 * w * 2 + partitions * 2.8 * 2;
    return [
      { slug: 'bwp-plywood', variant: '18 mm', qty: sheets(carcass + w * 2.6), what: 'Base units and shutters' },
      { slug: 'bwp-plywood', variant: '6 mm', qty: sheets(w * 2.8), what: 'Backs' },
      { slug: 'hpl-laminates', variant: laminate, qty: sheets(w * 2.6), what: 'Shutter faces' },
    ];
  }
  return [
    { slug: 'bwp-plywood', variant: '12 mm', qty: sheets(w * h), what: 'Panel substrate' },
    { slug: 'natural-veneers', variant: 'American walnut', qty: sheets(w * h), what: 'Veneer face' },
  ];
}

if (import.meta.env.DEV) {
  // Self-check: a 6 × 7 × 2 ft wardrobe needs 6 sheets of 18 mm, 2 of 6 mm and 2 of laminate.
  const e = estimate('wardrobe', { w: 6, h: 7, d: 2 }, 'Sage');
  console.assert(e[0].qty === 6 && e[1].qty === 2 && e[2].qty === 2, 'estimate(wardrobe)', e);
}
