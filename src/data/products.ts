/**
 * Products featured in the tour. Hardware names, models, specs and photos come from Inspace's own
 * catalogue at inspace.co.in. Their veneer, laminate, flooring and plywood pages are empty, so those
 * entries use generic names and finishes (flagged for the client to replace with their real ranges).
 */
type V3 = [number, number, number];

/** What a finish swap changes in the 3D scene. */
export type FinishTarget = 'pull' | 'lock' | 'knob' | 'cabinet' | 'door' | 'wall' | 'floor' | 'fluted' | 'laminate' | 'wardrobe' | 'frame' | 'none';

export interface Finish { name: string; hex: string }

export interface Product {
  id: string;
  range: string;
  name: string;
  blurb: string;
  specs: string[];
  price?: string;
  /** Photo on inspace.co.in (hot-linked; the demo does not copy their files). */
  img?: string;
  url?: string;
  target: FinishTarget;
  finishes?: Finish[];
  /** Hotspot position in the house, and the stops where its hotspot shows. */
  at: V3;
  show: string[];
  /** Close-up stop this product belongs to (clicking its hotspot flies there). */
  detail?: string;
  placeholder?: boolean;
}

const SITE = 'https://inspace.co.in/wp-content/uploads/';

const VENEERS: Finish[] = [
  { name: 'American walnut', hex: '#5e3c27' },
  { name: 'Burma teak', hex: '#8c5a2c' },
  { name: 'European oak', hex: '#b48c5c' },
  { name: 'Rosewood', hex: '#4b2620' },
  { name: 'White ash', hex: '#cdb895' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'tattva-bamboo',
    range: 'Tattva Designer Series',
    name: 'Bamboo pull handle',
    blurb: 'A hand-finished pull shaped like a bamboo cane, nodes and all. One of 21 sculpted designs in the Tattva series.',
    specs: ['21 designs, from Bean and Birdie to Leaf and Link', 'For main doors, wardrobes and partitions'],
    img: `${SITE}2023/02/2-300x300.jpg`,
    url: 'https://inspace.co.in/product/bamboo/',
    target: 'pull',
    finishes: [
      { name: 'Antique copper', hex: '#9a5b3a' },
      { name: 'Verdigris', hex: '#4f7f72' },
      { name: 'Brass gold', hex: '#c9a24a' },
      { name: 'Pewter', hex: '#8f8e88' },
      { name: 'Matte black', hex: '#1f1d1c' },
    ],
    at: [-0.8, 1.62, 6.12],
    show: ['entrance', 'hardware'],
    detail: 'hardware',
  },
  {
    id: 'ydme100nxt',
    range: 'Digital locks',
    name: 'YDME100NxT smart door lock',
    blurb: 'Fingerprint, PIN, RFID card and a mechanical key in one slim body, with an emergency power supply if the batteries run down.',
    specs: ['Fingerprint · PIN · RFID · key', 'Emergency power supply', 'Long battery life'],
    price: '₹15,499',
    img: `${SITE}2023/03/p2-300x300.webp`,
    url: 'https://inspace.co.in/product/ydme100nxt-smart-door-lock-black-fingerprint-pin-rfid-manual-key-access/',
    target: 'lock',
    finishes: [{ name: 'Black', hex: '#141414' }],
    at: [-0.46, 1.3, 6.1],
    show: ['entrance', 'hardware'],
    detail: 'hardware',
  },
  {
    id: 'main-door',
    range: 'Veneers',
    name: 'Veneered main door',
    blurb: 'A solid-core door faced in real wood veneer, sealed for Haldwani monsoons.',
    specs: ['Natural veneer face', 'Pick the species to match your interiors'],
    target: 'door',
    finishes: VENEERS,
    at: [-1.2, 2.1, 6.06],
    show: ['facade'],
    placeholder: true,
  },
  {
    id: 'windows',
    range: 'Windows',
    name: 'Casement & sliding windows',
    blurb: 'Slim-frame casement windows and three-track sliders that seal out mountain winters.',
    specs: ['Casement windows and doors', 'Three-track sliding windows and doors'],
    img: `${SITE}2023/03/casement-window-small.jpg`,
    url: 'https://inspace.co.in/windows/',
    target: 'frame',
    finishes: [
      { name: 'Anthracite', hex: '#2a2826' },
      { name: 'White', hex: '#e8e6e1' },
      { name: 'Wood grain', hex: '#6b4a30' },
    ],
    at: [-4.7, 2.2, 6.06],
    show: ['facade'],
  },
  {
    id: 'veneer',
    range: 'Veneers',
    name: 'Book-matched veneer wall',
    blurb: 'Consecutive leaves of veneer opened like a book, so the grain mirrors across the wall.',
    specs: ['Book-matched leaves', 'Walls, ceilings and furniture'],
    target: 'wall',
    finishes: VENEERS,
    at: [-7.84, 2.3, 3.4],
    show: ['living', 'surfaces'],
    detail: 'surfaces',
    placeholder: true,
  },
  {
    id: 'flooring',
    range: 'Wooden flooring',
    name: 'Engineered wood flooring',
    blurb: 'Real wood wear layer over a stable ply core: warm underfoot, no gaps through the dry winter.',
    specs: ['Click-lock planks', 'Real wood wear layer'],
    target: 'floor',
    finishes: [
      { name: 'Natural oak', hex: '#b08658' },
      { name: 'Smoked oak', hex: '#6f523a' },
      { name: 'Walnut', hex: '#5b3d29' },
      { name: 'Whitewashed', hex: '#cdbb9f' },
    ],
    at: [-5.6, 0.04, 4.9],
    show: ['living', 'surfaces'],
    detail: 'surfaces',
    placeholder: true,
  },
  {
    id: 'fluted',
    range: 'Decoratives',
    name: 'Fluted wall panels',
    blurb: 'Half-round flutes that catch the light either side of the feature wall.',
    specs: ['Decorative panels', 'Walls, islands and headboards'],
    target: 'fluted',
    finishes: [
      { name: 'Oak', hex: '#9b7650' },
      { name: 'Walnut', hex: '#5a3a27' },
      { name: 'Charcoal', hex: '#2d2b29' },
      { name: 'Ivory', hex: '#e4dccb' },
    ],
    at: [-7.8, 1.7, 0.55],
    show: ['living', 'surfaces'],
    detail: 'surfaces',
    placeholder: true,
  },
  {
    id: 'laminate',
    range: 'Laminates',
    name: 'High-pressure laminate shutters',
    blurb: 'Matte HPL that shrugs off steam, oil and turmeric. Wipe clean, every day, for years.',
    specs: ['1 mm high-pressure laminate', 'Kitchens, wardrobes and tables'],
    target: 'laminate',
    finishes: [
      { name: 'Sage', hex: '#7c8a76' },
      { name: 'Ivory', hex: '#e7e0d0' },
      { name: 'Charcoal', hex: '#303031' },
      { name: 'Terracotta', hex: '#a65b3f' },
      { name: 'Navy', hex: '#2b3a50' },
    ],
    at: [3.2, 0.3, -5.27],
    show: ['kitchen', 'fittings'],
    detail: 'fittings',
    placeholder: true,
  },
  {
    id: 'cabinet-handle',
    range: 'Cabinet handles',
    name: 'Cabinet handle, antique bronze',
    blurb: 'A classical bar handle in an aged bronze finish, sized for kitchen shutters and drawers.',
    specs: ['Also in Classical, Modern and Voltec V101', 'Shutters and drawers'],
    img: `${SITE}2023/03/h5.jpg`,
    url: 'https://inspace.co.in/product/cabinet-handle-antique-bronze/',
    target: 'cabinet',
    finishes: [
      { name: 'Antique bronze', hex: '#7a5a38' },
      { name: 'Brushed steel', hex: '#acaca6' },
      { name: 'Matte black', hex: '#1f1d1c' },
      { name: 'Brass gold', hex: '#c9a24a' },
    ],
    at: [2.26, 0.74, -5.25],
    show: ['kitchen', 'fittings'],
    detail: 'fittings',
  },
  {
    id: 'voltec-v204',
    range: 'Knobs',
    name: 'Voltec V204 knob',
    blurb: 'A round knob in zinc with a Corian face, for wall units and drawers.',
    specs: ['Zinc + Corian', 'Also V201 to V207'],
    img: `${SITE}2023/04/kn5-300x300.jpg`,
    url: 'https://inspace.co.in/product-category/hardware/knob/',
    target: 'knob',
    finishes: [
      { name: 'Satin', hex: '#c8c6bf' },
      { name: 'Antique', hex: '#8a6a43' },
      { name: 'Rose gold', hex: '#c08a74' },
      { name: 'Gold', hex: '#d1aa55' },
    ],
    at: [2.15, 1.5, -5.5],
    show: ['kitchen', 'fittings'],
    detail: 'fittings',
  },
  {
    id: 'wardrobe',
    range: 'Plywood & veneers',
    name: 'Full-height wardrobe',
    blurb: 'BWP plywood carcass, veneer shutters and soft-close hinges, floor to ceiling.',
    specs: ['BWP plywood carcass', 'Veneer or laminate shutters'],
    target: 'wardrobe',
    finishes: [VENEERS[2], VENEERS[0], VENEERS[1], VENEERS[3], VENEERS[4]],
    at: [-4.3, 2.0, -5.28],
    show: ['bedroom'],
    placeholder: true,
  },
  {
    id: 'safe',
    range: 'Safes',
    name: 'YFF/420/FG2 biometric safe',
    blurb: 'A 25-litre biometric locker with 60 minutes of fire resistance, built into the wardrobe.',
    specs: ['Biometric access', '60 min fire resistance', '25 litres'],
    img: `${SITE}2023/03/p6-300x300.webp`,
    url: 'https://inspace.co.in/product-category/hardware/digital-locks-and-safes/',
    target: 'none',
    at: [-5.95, 0.42, -5.36],
    show: ['bedroom'],
  },
  {
    id: 'bwp-plywood',
    range: 'Plywood',
    name: 'BWP plywood',
    blurb: 'Boiling-water-proof glue lines, termite-treated hardwood plies and a calibrated core that stays flat.',
    specs: ['Boiling-water-proof grade', 'Termite and borer treated', '6 · 12 · 18 · 25 mm'],
    target: 'none',
    at: [-6.65, 1.45, -4.6],
    show: [],
    placeholder: true,
  },
];

export const productById = Object.fromEntries(PRODUCTS.map((p) => [p.id, p])) as Record<string, Product>;

export const DEFAULT_FINISH = Object.fromEntries(
  PRODUCTS.filter((p) => p.finishes && p.target !== 'none').map((p) => [p.target, p.finishes![0].name]),
) as Partial<Record<FinishTarget, string>>;

export const finishFor = (target: FinishTarget, name?: string) =>
  PRODUCTS.find((p) => p.target === target)?.finishes?.find((f) => f.name === name);

export const enquiryLink = (p: Product, finish?: string) =>
  `https://wa.me/919650622273?text=${encodeURIComponent(`Hi Inspace, I'd like details on the ${p.name}${finish ? ` (${finish})` : ''}.`)}`;
