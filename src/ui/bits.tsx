import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { WHATSAPP } from '../data/tour';
import { WhatsAppIcon } from './icons';

/**
 * Odometer figure (from hoops-site's CounterRoll): always shows the real number; the first time it
 * scrolls into view each digit strip spins a full turn (the right-most digit the most) and lands on it.
 */
export function CounterRoll({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [rolled, setRolled] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setRolled(true), io.disconnect()), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const digits = String(value).split('').map(Number);
  return (
    <span ref={ref} className="roll" aria-label={String(value)}>
      {digits.map((d, i) => {
        const turns = rolled ? 1 + (i === digits.length - 1 ? 1 : 0) : 0;
        return (
          <span key={i} className="roll-digit" aria-hidden="true">
            <span className="roll-strip" style={{ transform: `translateY(-${d + turns * 10}em)`, transition: rolled ? `transform ${1100 + i * 250}ms cubic-bezier(0.16, 1, 0.3, 1)` : 'none' }}>
              {Array.from({ length: 30 }, (_, k) => <span key={k}>{k % 10}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Shows `fallback` instead of crashing the page when a 3D scene throws (from space-portfolio). */
export class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('Recovered from a render error:', error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** True when this browser can draw WebGL at all. */
export const hasWebGL = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

/**
 * Phones only (from Vibe & Pixel): a WhatsApp button that appears once you're past the 3D tour, and
 * stays away where the page already has one in that corner (product order bar, quote form).
 */
export function FloatingWhatsApp() {
  const { pathname } = useLocation();
  const [past, setPast] = useState(pathname !== '/');
  useEffect(() => {
    if (pathname !== '/') return setPast(true);
    const tour = document.getElementById('tour');
    if (!tour) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(tour);
    return () => io.disconnect();
  }, [pathname]);
  if (!past || pathname.startsWith('/p/') || pathname === '/quote') return null;
  return (
    <a className="fab-wa" href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Chat with Inspace on WhatsApp">
      <WhatsAppIcon />
    </a>
  );
}
