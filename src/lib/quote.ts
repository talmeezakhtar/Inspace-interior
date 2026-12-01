import { useSyncExternalStore } from 'react';
import { bySlug, money, type ShopItem } from '../data/shop';
import { WHATSAPP } from '../data/tour';

/**
 * The quote list (ported from the bakery cart): lines live in this browser's localStorage and
 * every component reads them through one external store.
 * shortcut: device-only list; move it server-side if Inspace wants saved quotes or staff follow-up.
 */
export interface Line { slug: string; variant?: string; qty: number }

const KEY = 'inspace-quote';
const EMPTY: Line[] = [];
let cache: Line[] = EMPTY;
let raw: string | null = null;
const listeners = new Set<() => void>();

function read(): Line[] {
  let s: string | null = null;
  try {
    s = localStorage.getItem(KEY);
  } catch {
    return cache; // storage blocked (private mode): keep the list in memory for this visit
  }
  if (s !== raw) {
    raw = s;
    try {
      // Drop lines whose product no longer exists, so an old list never breaks the page.
      cache = s ? (JSON.parse(s) as Line[]).filter((l) => bySlug[l.slug] && l.qty > 0) : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}
function write(lines: Line[]) {
  cache = lines;
  try {
    raw = JSON.stringify(lines);
    localStorage.setItem(KEY, raw);
  } catch {
    /* memory only */
  }
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener('storage', l);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', l);
  };
}

export const useQuote = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export const quote = {
  add(slug: string, variant?: string, qty = 1) {
    const lines = read();
    const hit = lines.find((l) => l.slug === slug && l.variant === variant);
    write(hit ? lines.map((l) => (l === hit ? { ...l, qty: l.qty + qty } : l)) : [...lines, { slug, variant, qty }]);
  },
  setQty(i: number, qty: number) {
    write(qty < 1 ? read().filter((_, j) => j !== i) : read().map((l, j) => (j === i ? { ...l, qty } : l)));
  },
  clear: () => write([]),
};

export const count = (lines: Line[]) => lines.reduce((n, l) => n + l.qty, 0);

const unitLabel = (item: ShopItem, qty: number) =>
  item.unit === 'consultation' ? 'consultation' : item.unit === 'sq ft' ? 'sq ft' : `${item.unit}${qty === 1 ? '' : 's'}`;

/** Known prices only; everything else is quoted by the store. */
export function totals(lines: Line[]) {
  let known = 0, onRequest = 0;
  for (const l of lines) {
    const p = bySlug[l.slug]?.price;
    if (p) known += p * l.qty;
    else onRequest++;
  }
  return { known, onRequest };
}

export function lineText(l: Line) {
  const item = bySlug[l.slug];
  return `${l.qty} ${unitLabel(item, l.qty)} · ${item.name}${l.variant ? ` (${l.variant})` : ''}`;
}

/** The message that goes to the store: every line, known prices, and the buyer's details. */
export function quoteMessage(lines: Line[], who?: { name?: string; place?: string; when?: string; note?: string }) {
  const { known, onRequest } = totals(lines);
  const parts = [
    `Hi Inspace, I'd like a quote for:`,
    ...lines.map((l, i) => `${i + 1}. ${lineText(l)}`),
    known ? `Listed prices so far: ${money(known)}${onRequest ? ` + ${onRequest} item${onRequest > 1 ? 's' : ''} to quote` : ''}` : '',
    who?.name ? `Name: ${who.name}` : '',
    who?.place ? `Site: ${who.place}` : '',
    who?.when ? `Needed: ${who.when}` : '',
    who?.note ? `Note: ${who.note}` : '',
  ];
  return parts.filter(Boolean).join('\n');
}

export const whatsappLink = (text: string) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const unitOf = unitLabel;

if (import.meta.env.DEV) {
  // Self-check for the message builder (money and line formatting).
  const sample = quoteMessage([{ slug: 'ydme100nxt-smart-door-lock', variant: 'Black', qty: 2 }]);
  console.assert(sample.includes('2 pieces · YDME100NxT smart door lock (Black)') && sample.includes('₹30,998'), 'quoteMessage format', sample);
}
