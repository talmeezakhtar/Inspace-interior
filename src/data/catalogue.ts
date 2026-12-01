/**
 * Inspace's hardware catalogue as listed on inspace.co.in (names, photos, product pages), plus the
 * category rail. Photos are hot-linked from their site; nothing is copied into this project.
 */
const U = 'https://inspace.co.in/wp-content/uploads/';
const P = 'https://inspace.co.in/product/';

export type HardwareRange = 'Tattva Designer Series' | 'Knobs' | 'Pull handles' | 'Cabinet handles' | 'Locks & safes';

export interface CatalogueItem {
  name: string;
  range: HardwareRange;
  /** 300px thumbnail path under wp-content/uploads */
  thumb: string;
  url: string;
  price?: string;
  /** Product id in data/products.ts when this piece is modelled in 3D. */
  model?: string;
}

/** Full-size photo: WordPress thumbnails carry a -300x300 suffix. */
export const fullImage = (thumb: string) => U + thumb.replace(/-300x300(\.\w+)$/, '$1');
export const thumbImage = (thumb: string) => U + thumb;

const tattva: [string, string][] = [
  ['Bamboo', '2'], ['Bean', '1'], ['Bench', '3'], ['Bevel', '4'], ['Birdie', '5'], ['Branch', '6'], ['Chain', '7'],
  ['Chisel', '8'], ['Coil', '9'], ['Crease', '10'], ['Duct', '11'], ['Eden', '12'], ['Edge', '13'], ['Ellipse', '14'],
  ['Groove', '15'], ['Hands', '16'], ['Hash', '17'], ['Hex', '18'], ['Lava', '19'], ['Leaf', '20'], ['Link', '21'],
];

export const CATALOGUE: CatalogueItem[] = [
  ...tattva.map(([name, n]): CatalogueItem => ({
    name,
    range: 'Tattva Designer Series',
    thumb: `2023/02/${n}-300x300.jpg`,
    url: `${P}${name.toLowerCase()}/`,
    model: name === 'Bamboo' ? 'tattva-bamboo' : undefined,
  })),
  ...['V201:kn1', 'V202:kn3', 'V203:kn4', 'V204:kn5', 'V205:kn6', 'V206:kn7', 'V207:kn8'].map((s): CatalogueItem => {
    const [m, f] = s.split(':');
    return {
      name: `Voltec ${m}`,
      range: 'Knobs',
      thumb: `2023/04/${f}-300x300.jpg`,
      url: 'https://inspace.co.in/product-category/hardware/knob/',
      model: m === 'V204' ? 'voltec-v204' : undefined,
    };
  }),
  { name: 'Voltec V-601', range: 'Pull handles', thumb: '2023/04/ph1-300x300.jpg', url: 'https://inspace.co.in/product-category/hardware/pull-handles/' },
  { name: 'Voltec V-602', range: 'Pull handles', thumb: '2023/04/ph31-300x300.jpg', url: 'https://inspace.co.in/product-category/hardware/pull-handles/' },
  { name: 'Cabinet handle, antique bronze', range: 'Cabinet handles', thumb: '2023/03/h5-300x300.jpg', url: `${P}cabinet-handle-antique-bronze/`, model: 'cabinet-handle' },
  { name: 'Cabinet handle & pull', range: 'Cabinet handles', thumb: '2023/03/h6-300x300.jpg', url: `${P}cabinet-handle-pull/` },
  { name: 'Classical cabinet handle', range: 'Cabinet handles', thumb: '2023/03/h2-1-300x300.jpg', url: 'https://inspace.co.in/product-category/hardware/cabinet-handles/' },
  { name: 'Classical cabinet handle II', range: 'Cabinet handles', thumb: '2023/03/h3-300x300.jpg', url: 'https://inspace.co.in/product-category/hardware/cabinet-handles/' },
  { name: 'Classical knob, 52 mm antique', range: 'Cabinet handles', thumb: '2023/03/h1.jpg', url: 'https://inspace.co.in/product-category/hardware/cabinet-handles/' },
  { name: 'Modern cabinet handle', range: 'Cabinet handles', thumb: '2023/03/h4-300x300.jpg', url: 'https://inspace.co.in/product-category/hardware/cabinet-handles/' },
  { name: 'Voltec V101', range: 'Cabinet handles', thumb: '2023/04/ch1-300x300.jpg', url: 'https://inspace.co.in/product-category/hardware/cabinet-handles/' },
  { name: 'YDME100NxT smart door lock', range: 'Locks & safes', thumb: '2023/03/p2-300x300.webp', url: `${P}ydme100nxt-smart-door-lock-black-fingerprint-pin-rfid-manual-key-access/`, price: '₹15,499', model: 'ydme100nxt' },
  { name: 'YDM 4115-A biometric smart lock', range: 'Locks & safes', thumb: '2023/03/Image-Resize-1000-X-1000_720x-300x300.webp', url: 'https://inspace.co.in/product-category/hardware/digital-locks-and-safes/', price: '₹28,499' },
  { name: 'YDME50NxT smart door lock', range: 'Locks & safes', thumb: '2023/03/p3-300x300.webp', url: 'https://inspace.co.in/product-category/hardware/digital-locks-and-safes/' },
  { name: 'YDR 3110 smart lock', range: 'Locks & safes', thumb: '2023/03/p4-300x300.webp', url: 'https://inspace.co.in/product-category/hardware/digital-locks-and-safes/' },
  { name: 'YMI 70 RB push-pull smart lock', range: 'Locks & safes', thumb: '2023/03/p5-300x300.webp', url: 'https://inspace.co.in/product-category/hardware/digital-locks-and-safes/' },
  { name: 'YFF/420/FG2 biometric safe', range: 'Locks & safes', thumb: '2023/03/p6-300x300.webp', url: 'https://inspace.co.in/product-category/hardware/digital-locks-and-safes/', model: 'safe' },
  { name: 'YFM/420/FG2 office fire safe', range: 'Locks & safes', thumb: '2023/03/p7-300x300.webp', url: 'https://inspace.co.in/product-category/hardware/digital-locks-and-safes/' },
];

export const RANGES: HardwareRange[] = ['Tattva Designer Series', 'Knobs', 'Pull handles', 'Cabinet handles', 'Locks & safes'];

/** Category rail. img = photo from their site; tex = our scanned texture for ranges without photos. */
export interface Category {
  name: string;
  line: string;
  img?: string;
  tex?: string;
  /** Where "Explore" goes on this page. */
  href: string;
}

export const CATEGORIES: Category[] = [
  { name: 'Kitchens', line: 'Modular kitchens, built around how you cook.', img: `${U}2023/02/c3.jpg`, href: '/shop/kitchens' },
  { name: 'Veneers', line: 'Natural species, matched leaf by leaf.', img: `${U}2023/02/c5.jpg`, href: '/shop/veneers' },
  { name: 'Windows', line: 'Casement and sliding, sealed for the hills.', img: `${U}2023/03/banners2.jpg`, href: '/shop/windows' },
  { name: 'Decoratives', line: 'Fluted panels, louvres and feature walls.', img: `${U}2023/02/c7.jpg`, href: '/shop/decoratives' },
  { name: 'Hardware', line: 'Tattva, Voltec and smart locks.', img: `${U}2023/02/2.jpg`, href: '/shop/hardware' },
  { name: 'Wooden flooring', line: 'Engineered planks, warm through the winter.', tex: '/tex/wood_floor_diff.jpg', href: '/shop/flooring' },
  { name: 'Laminates', line: 'Matte high-pressure laminates for daily wear.', href: '/shop/laminates' },
  { name: 'Plywood', line: 'The calibrated core under every finish.', tex: '/tex/plywood_diff.jpg', href: '/shop/plywood' },
];
