type V3 = [number, number, number];

export interface Stop {
  id: string;
  chapter: string;
  title: string;
  meta: string;
  heading: string;
  body: string;
  /** Close-up stops show product cards instead of editorial copy and are left out of the room rail. */
  kind?: 'room' | 'detail';
  products?: string[];
  cta?: { label: string; href: string }[];
  /** What the camera frames: centre and size (width, height) of the subject in metres. */
  target: V3;
  size: [number, number];
  /** Direction from the subject to the camera. */
  dir: V3;
  /** Rooms are small: past this distance the camera widens its lens instead of backing through a wall. */
  maxDist?: number;
  /** Waypoints flown through on the way into this stop (doorways, corridors). */
  via?: { pos: V3; look: V3 }[];
  /** Scroll length in screen heights: [travel into this stop, hold on it]. d = desktop, m = phones. */
  len: { d: [number, number]; m: [number, number] };
}

export const WHATSAPP = 'https://wa.me/919650622273';
export const PHONE = 'tel:+918958200063';
export const MAPS = 'https://www.google.com/maps/search/?api=1&query=Inspace+Plywood+Hardware+Haldwani';

export const STOPS: Stop[] = [
  {
    id: 'plan',
    chapter: '00',
    title: 'The plan',
    meta: 'Every home starts on paper',
    heading: 'Spaces made from better materials.',
    body: 'Plywood, veneers, laminates, flooring and hardware for homes in Haldwani and across Uttarakhand. Scroll to walk through one.',
    target: [0, 0, 0.3],
    size: [17, 13],
    dir: [0, 1, 0.32],
    len: { d: [0, 0.6], m: [0, 0.4] },
  },
  {
    id: 'facade',
    chapter: '01',
    title: 'The facade',
    meta: 'Windows · Main door',
    heading: 'Built for the hills, finished like a gallery.',
    body: 'Slim-frame windows that seal against mountain winters, and a solid-core main door faced in real veneer.',
    target: [0, 1.6, 0.5],
    size: [17, 5],
    dir: [0.55, 0.24, 1],
    len: { d: [1.6, 0.7], m: [1.0, 0.4] },
  },
  {
    id: 'entrance',
    chapter: '02',
    title: 'The entrance',
    meta: 'Digital lock · Tattva pull handle',
    heading: 'Hardware that welcomes you home.',
    body: 'Fingerprint and PIN digital locks, and the hand-finished Tattva Designer Series pull handles.',
    target: [-0.85, 1.3, 6.05],
    size: [1.9, 2.7],
    dir: [0.6, -0.06, 1],
    maxDist: 3.6,
    len: { d: [1.2, 0.7], m: [0.8, 0.4] },
  },
  {
    id: 'hardware',
    kind: 'detail',
    chapter: '02',
    title: 'Up close: door hardware',
    meta: 'Tattva Bamboo · YDME100NxT',
    heading: 'Door hardware, up close.',
    body: '',
    products: ['tattva-bamboo', 'ydme100nxt'],
    target: [-0.72, 1.2, 6.1],
    size: [0.62, 1.25],
    dir: [0.5, 0.05, 1],
    maxDist: 1.6,
    len: { d: [0.9, 1.1], m: [0.6, 0.7] },
  },
  {
    id: 'living',
    chapter: '03',
    title: 'The living room',
    meta: 'Oak flooring · Walnut veneer · Fluted panels',
    heading: 'Warm underfoot, rich on the walls.',
    body: 'Engineered oak flooring, a book-matched walnut veneer wall and fluted decorative panels either side.',
    target: [-6.2, 1.5, 3],
    size: [6, 3.2],
    dir: [1, 0.1, 0.12],
    maxDist: 7,
    via: [
      { pos: [-1, 1.6, 7.6], look: [-1, 1.45, 4] },
      { pos: [-1, 1.6, 4.4], look: [-5, 1.4, 3.2] },
    ],
    len: { d: [1.4, 0.8], m: [0.9, 0.45] },
  },
  {
    id: 'surfaces',
    kind: 'detail',
    chapter: '03',
    title: 'Up close: surfaces',
    meta: 'Veneer · Flooring · Fluted panels',
    heading: 'Surfaces, up close.',
    body: '',
    products: ['veneer', 'flooring', 'fluted'],
    target: [-7.45, 0.95, 1.1],
    size: [1.5, 1.9],
    dir: [1, 0.32, 0.55],
    maxDist: 2.5,
    len: { d: [0.9, 1.1], m: [0.6, 0.7] },
  },
  {
    id: 'kitchen',
    chapter: '04',
    title: 'The kitchen',
    meta: 'Laminates · Cabinet handles · Knobs',
    heading: 'A kitchen that takes the daily heat.',
    body: 'High-pressure laminate shutters that shrug off steam and turmeric, with handles that feel right ten thousand times.',
    target: [4.5, 1.0, -3.5],
    size: [6.4, 2.5],
    dir: [-0.3, 0.12, 1],
    maxDist: 7.5,
    via: [{ pos: [0.6, 1.6, 2.4], look: [4, 1.2, -2] }],
    len: { d: [1.3, 0.8], m: [0.9, 0.45] },
  },
  {
    id: 'fittings',
    kind: 'detail',
    chapter: '04',
    title: 'Up close: fittings',
    meta: 'Laminate · Cabinet handles · Voltec knobs',
    heading: 'Fittings, up close.',
    body: '',
    products: ['laminate', 'cabinet-handle', 'voltec-v204'],
    target: [2.55, 1.15, -5.3],
    size: [1.6, 1.4],
    dir: [0.4, 0.12, 1],
    maxDist: 2.0,
    len: { d: [0.9, 1.1], m: [0.6, 0.7] },
  },
  {
    id: 'bedroom',
    chapter: '05',
    title: 'The bedroom',
    meta: 'Wardrobe · Digital safe',
    heading: 'Storage that closes softly.',
    body: 'A full-height wardrobe in BWP plywood with veneer shutters, soft-close hinges and a digital safe built in.',
    target: [-5.4, 1.35, -5.6],
    size: [4.8, 2.9],
    dir: [0.15, 0.08, 1],
    maxDist: 5.2,
    via: [
      { pos: [2.4, 1.6, 1.4], look: [-0.7, 1.4, -1] },
      { pos: [-0.7, 1.6, 1.8], look: [-0.7, 1.4, -3] },
      { pos: [-0.7, 1.6, -0.9], look: [-4.5, 1.3, -5] },
    ],
    len: { d: [1.4, 0.8], m: [0.9, 0.45] },
  },
  {
    id: 'inside',
    kind: 'detail',
    products: ['bwp-plywood'],
    chapter: '05',
    title: 'Inside the panel',
    meta: 'BWP plywood · 7-ply core',
    heading: "What's inside matters.",
    body: 'Boiling-water-proof glue, termite-treated hardwood plies and a calibrated core that stays flat for decades.',
    target: [-6.65, 1.45, -4.6],
    size: [1.5, 1.9],
    dir: [0.9, 0.15, 1],
    maxDist: 2.6,
    len: { d: [1.1, 0.9], m: [0.8, 0.5] },
  },
  {
    id: 'home',
    chapter: '06',
    title: 'The whole home',
    meta: 'Showroom · Haldwani',
    heading: 'Walk through it for real.',
    body: 'Every finish in this home is on display at our Haldwani showroom. Bring your plan; we will help you choose.',
    cta: [
      { label: 'WhatsApp us', href: WHATSAPP },
      { label: 'Get directions', href: MAPS },
    ],
    target: [0, 0.4, 0],
    size: [17, 13],
    dir: [0.6, 1.1, 0.9],
    via: [{ pos: [-3, 4.6, -1], look: [-3, 0.6, -3] }],
    len: { d: [1.6, 0.8], m: [1.0, 0.5] },
  },
];

/** Scroll timeline: maps screen-heights scrolled to a float stop index, with flat holds. */
export function timeline(compact: boolean) {
  const marks: { start: number; travel: number; hold: number }[] = [];
  let at = 0;
  for (const s of STOPS) {
    const [travel, hold] = compact ? s.len.m : s.len.d;
    marks.push({ start: at, travel, hold });
    at += travel + hold;
  }
  const total = at;
  const toT = (v: number) => {
    for (let i = marks.length - 1; i >= 0; i--) {
      const m = marks[i];
      if (v >= m.start) {
        if (v >= m.start + m.travel) return i; // holding on stop i
        return i - 1 + (v - m.start) / m.travel; // travelling from i-1 to i
      }
    }
    return 0;
  };
  /** Screen-heights at which stop i's hold begins (for jump links). */
  const holdStart = (i: number) => marks[i].start + marks[i].travel + 0.02;
  return { total, toT, holdStart };
}

/** Stop index by id, so scene animations stay in sync when stops are added. */
export const IDX = Object.fromEntries(STOPS.map((s, i) => [s.id, i])) as Record<string, number>;
