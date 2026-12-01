/**
 * One catalogue for the shop: Inspace's hardware and windows from inspace.co.in (names, photos,
 * listed prices), plus their material ranges. Material range names and finishes are placeholders
 * until Inspace supplies their real ranges (their site's pages for these are empty).
 */
import { CATALOGUE, fullImage, thumbImage } from './catalogue';
import { productById } from './products';

export type Kind = 'veneer' | 'laminate' | 'flooring' | 'fluted' | 'plywood' | 'kitchen' | 'window' | 'pull' | 'knob' | 'cabinet' | 'lock' | 'safe';

export interface Variant { name: string; hex: string }

export interface ShopItem {
  slug: string;
  name: string;
  range: RangeId;
  kind: Kind;
  blurb: string;
  specs: string[];
  unit: 'piece' | 'sheet' | 'sq ft' | 'consultation';
  /** Rupees, only where their own site lists a price. */
  price?: number;
  variantLabel?: string;
  variants?: Variant[];
  /** Photos (full size) and a listing thumbnail; materials draw their own swatch instead. */
  photos?: string[];
  thumb?: string;
  /** Texture used to draw material swatches. */
  tex?: string;
  /** Product id in products.ts when this piece is modelled in 3D, and the tour stop that shows it. */
  model?: string;
  tour?: string;
  url?: string;
}

export type RangeId = 'plywood' | 'veneers' | 'laminates' | 'flooring' | 'decoratives' | 'windows' | 'kitchens' | 'hardware';

export const RANGES: { id: RangeId; name: string; line: string }[] = [
  { id: 'hardware', name: 'Hardware', line: 'Tattva designer pulls, Voltec knobs and handles, smart locks and safes.' },
  { id: 'veneers', name: 'Veneers', line: 'Natural species for doors, walls and furniture.' },
  { id: 'laminates', name: 'Laminates', line: 'High-pressure laminates for kitchens and wardrobes.' },
  { id: 'plywood', name: 'Plywood', line: 'The calibrated core under every finish.' },
  { id: 'flooring', name: 'Wooden flooring', line: 'Engineered planks, warm through the winter.' },
  { id: 'decoratives', name: 'Decoratives', line: 'Fluted panels and feature walls.' },
  { id: 'windows', name: 'Windows', line: 'Casement and sliding windows and doors.' },
  { id: 'kitchens', name: 'Kitchens', line: 'Modular kitchens, planned with you.' },
];

const fin = (id: string) => productById[id]?.finishes?.map((f) => ({ name: f.name, hex: f.hex }));
const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const rupees = (s?: string) => (s ? Number(s.replace(/[^0-9]/g, '')) : undefined);

/** Finishes their catalogue photos actually show, per hardware model. */
const HW_VARIANTS: Record<string, Variant[]> = {
  'Voltec V201': [{ name: 'Antique', hex: '#8a6a43' }, { name: 'Black matt', hex: '#232120' }, { name: 'Black glossy', hex: '#101010' }],
  'Voltec V204': fin('voltec-v204')!,
  'YDR 3110 smart lock': [{ name: 'Silver', hex: '#b8b8b4' }, { name: 'Black', hex: '#161616' }],
  'YDME100NxT smart door lock': [{ name: 'Black', hex: '#141414' }],
  'YDME50NxT smart door lock': [{ name: 'Black', hex: '#141414' }],
  'YDM 4115-A biometric smart lock': [{ name: 'Brown', hex: '#5a3b2a' }],
  'YMI 70 RB push-pull smart lock': [{ name: 'Red bronze', hex: '#7b3f2c' }],
  'YFF/420/FG2 biometric safe': [{ name: 'Black', hex: '#202020' }],
  'Cabinet handle, antique bronze': fin('cabinet-handle')!,
};
const TATTVA = fin('tattva-bamboo')!;

const hwKind = (range: string, name: string): Kind =>
  range === 'Knobs' ? 'knob' : range === 'Pull handles' || range === 'Tattva Designer Series' ? 'pull' : range === 'Cabinet handles' ? (/knob/i.test(name) ? 'knob' : 'cabinet') : /safe/i.test(name) ? 'safe' : 'lock';

const hardware: ShopItem[] = CATALOGUE.map((c) => {
  const kind = hwKind(c.range, c.name);
  const p = c.model ? productById[c.model] : undefined;
  return {
    slug: slug(c.range === 'Tattva Designer Series' ? `tattva ${c.name}` : c.name),
    name: c.range === 'Tattva Designer Series' ? `Tattva ${c.name}` : c.name,
    range: 'hardware',
    kind,
    blurb:
      p?.blurb ??
      (c.range === 'Tattva Designer Series'
        ? `${c.name}, a hand-finished designer pull from the Tattva series of 21 sculpted designs.`
        : kind === 'lock' || kind === 'safe'
          ? 'Smart access hardware, fitted and set up by the showroom team.'
          : `${c.range.replace(/s$/, '')} from Inspace's hardware wall, available to handle at the showroom.`),
    specs: p?.specs ?? [c.range],
    unit: 'piece',
    price: rupees(c.price),
    variantLabel: 'Finish',
    variants: HW_VARIANTS[c.name] ?? (c.range === 'Tattva Designer Series' ? TATTVA : undefined),
    photos: [fullImage(c.thumb)],
    thumb: thumbImage(c.thumb),
    model: c.model,
    tour: p?.detail ?? (c.model === 'safe' ? 'bedroom' : undefined),
    url: c.url,
  };
});

const W = 'https://inspace.co.in/wp-content/uploads/2023/03/';
const WINDOW_FRAMES = fin('windows')!;
const windows: ShopItem[] = [
  ['Casement window', 'casement-window-small.jpg'],
  ['Casement door', 'casement-door-small.jpg'],
  ['Three-track sliding window', 'three-track-sliding-window-small.jpg'],
  ['Three-track sliding door', 'three-track-sliding-door-small.jpg'],
].map(([name, file]) => ({
  slug: slug(name),
  name,
  range: 'windows' as const,
  kind: 'window' as const,
  blurb: 'Slim frames and sealed glazing, made to your opening and fitted by the showroom team.',
  specs: ['Made to measure', 'Frame colour to choose'],
  unit: 'sq ft' as const,
  variantLabel: 'Frame',
  variants: WINDOW_FRAMES,
  photos: [W + file],
  thumb: W + file,
  url: 'https://inspace.co.in/windows/',
}));

const materials: ShopItem[] = [
  {
    slug: 'natural-veneers', name: 'Natural veneers', range: 'veneers', kind: 'veneer',
    blurb: productById.veneer.blurb, specs: ['Sold by the sheet', 'Book-matched on request', 'Walls, doors and furniture'],
    unit: 'sheet', variantLabel: 'Species', variants: fin('veneer'), tex: '/tex/american_walnut_veneer_diff.jpg', model: 'veneer', tour: 'surfaces',
  },
  {
    slug: 'hpl-laminates', name: 'High-pressure laminates', range: 'laminates', kind: 'laminate',
    blurb: productById.laminate.blurb, specs: ['1 mm HPL, sold by the sheet', 'Matte, wipe-clean surface', 'Kitchens, wardrobes and tables'],
    unit: 'sheet', variantLabel: 'Colour', variants: fin('laminate'), model: 'laminate', tour: 'fittings',
  },
  {
    slug: 'bwp-plywood', name: 'BWP plywood', range: 'plywood', kind: 'plywood',
    blurb: productById['bwp-plywood'].blurb, specs: ['Boiling-water-proof grade', 'Termite and borer treated', '8 × 4 ft sheets'],
    unit: 'sheet', variantLabel: 'Thickness',
    variants: [{ name: '6 mm', hex: '#c9a77b' }, { name: '12 mm', hex: '#c9a77b' }, { name: '18 mm', hex: '#c9a77b' }, { name: '25 mm', hex: '#c9a77b' }],
    tex: '/tex/plywood_diff.jpg', tour: 'inside',
  },
  {
    slug: 'engineered-wood-flooring', name: 'Engineered wood flooring', range: 'flooring', kind: 'flooring',
    blurb: productById.flooring.blurb, specs: ['Click-lock planks', 'Real wood wear layer', 'Priced by the square foot'],
    unit: 'sq ft', variantLabel: 'Tone', variants: fin('flooring'), tex: '/tex/wood_floor_diff.jpg', model: 'flooring', tour: 'surfaces',
  },
  {
    slug: 'fluted-wall-panels', name: 'Fluted wall panels', range: 'decoratives', kind: 'fluted',
    blurb: productById.fluted.blurb, specs: ['Half-round flutes', 'Walls, islands and headboards'],
    unit: 'sheet', variantLabel: 'Colour', variants: fin('fluted'), model: 'fluted', tour: 'surfaces',
  },
  {
    slug: 'modular-kitchen', name: 'Modular kitchen', range: 'kitchens', kind: 'kitchen',
    blurb: 'A kitchen planned around how you cook: BWP carcasses, HPL shutters and the hardware to match.',
    specs: ['Planned at the showroom or on site', 'Shutters in any laminate', 'Handles and knobs from the hardware wall'],
    unit: 'consultation', variantLabel: 'Shutters', variants: fin('laminate'),
    photos: ['https://inspace.co.in/wp-content/uploads/2023/02/c3.jpg'], thumb: 'https://inspace.co.in/wp-content/uploads/2023/02/c3.jpg', tour: 'kitchen',
  },
];

export const SHOP: ShopItem[] = [...materials, ...windows, ...hardware];
export const bySlug = Object.fromEntries(SHOP.map((i) => [i.slug, i])) as Record<string, ShopItem>;
export const rangeName = (id: RangeId) => RANGES.find((r) => r.id === id)!.name;
export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;

if (import.meta.env.DEV) {
  // Self-check: slugs must be unique or product links collide.
  console.assert(Object.keys(bySlug).length === SHOP.length, 'duplicate shop slugs');
}
