import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { ShopItem } from '../data/shop';
import { finePointer, reducedMotion } from '../lib/viewport';

/**
 * Product stage, ported from hoops-site's sneaker-product-hero: the piece floats over a floor
 * shadow, leans towards the pointer while a glow follows it, a band of light crosses it on every
 * finish change, and the finish name slides by huge behind it. Each product type then gets its own
 * change transition (see `transitions` below). Reduced motion: everything changes in place.
 */

const swatchStyle = (hex: string, kind: ShopItem['kind']) =>
  ({
    '--sw': hex,
    '--tex': kind === 'veneer' ? 'url(/tex/oak_veneer_01_diff.jpg)' : kind === 'flooring' ? 'url(/tex/wood_floor_diff.jpg)' : kind === 'plywood' ? 'url(/tex/plywood_diff.jpg)' : 'none',
  }) as CSSProperties;

/** A full-board swatch; strips crop a slice of it so a split board still reads as one sheet. */
function Sheet({ hex, kind, slice }: { hex: string; kind: ShopItem['kind']; slice?: { i: number; n: number; axis: 'x' | 'y' } }) {
  const style = swatchStyle(hex, kind);
  if (slice) {
    const pos = `${-slice.i * 100}%`;
    Object.assign(style, slice.axis === 'x' ? { width: `${slice.n * 100}%`, left: pos } : { height: `${slice.n * 100}%`, top: pos });
  }
  return <span className="thumb thumb-swatch mat-sheet" data-kind={kind === 'kitchen' ? 'laminate' : kind} style={style} />;
}

const STRIPS: Partial<Record<ShopItem['kind'], { n: number; axis: 'x' | 'y' }>> = {
  laminate: { n: 9, axis: 'x' }, // paper-flip (jasmine-portfolio's PaperFlip), sheet turns over
  kitchen: { n: 9, axis: 'x' },
  fluted: { n: 12, axis: 'x' }, // louvres turning left to right
  flooring: { n: 6, axis: 'y' }, // planks flipping over in a wave
};

/** Plies for a plywood thickness: thin sheets have few, thick ones many. */
const plies = (v: string) => Math.max(3, Math.round(parseInt(v, 10) / 1.8) | 1);

export function Stage({ item, index, children }: { item: ShopItem; index: number; children?: ReactNode }) {
  const variants = item.variants ?? [{ name: item.name, hex: '#c9a77b' }];
  const v = variants[index];
  const root = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLSpanElement>(null);
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const fx = useRef<HTMLDivElement>(null);
  const shown = useRef(index);
  const [base, setBase] = useState(index); // the finish under any transition overlay
  const [lifted, setLifted] = useState(false);
  const isMaterial = ['veneer', 'laminate', 'flooring', 'fluted', 'plywood'].includes(item.kind) || (item.kind === 'kitchen' && !item.photos);
  const photo = item.photos?.[0];

  useLayoutEffect(() => {
    words.current.forEach((el, i) => el && gsap.set(el, { yPercent: 0, autoAlpha: i === shown.current ? 1 : 0 }));
  }, [item.slug]);

  // Slow float while on screen.
  useEffect(() => {
    if (reducedMotion() || !float.current || !floor.current) return;
    const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 2.8, ease: 'sine.inOut' } });
    tl.to(float.current, { y: -10 }, 0).to(floor.current, { scaleX: 0.86, opacity: 0.55 }, 0);
    return () => void tl.kill();
  }, [item.slug]);

  // Lean towards a fine pointer; the glow (and the raking lamp on materials) follows.
  useEffect(() => {
    const r = root.current, t = tilt.current;
    if (!r || !t || reducedMotion() || !finePointer()) return;
    gsap.set(t, { transformPerspective: 1100 });
    const ry = gsap.quickTo(t, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const rx = gsap.quickTo(t, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const move = (e: PointerEvent) => {
      const b = r.getBoundingClientRect();
      const nx = ((e.clientX - b.left) / b.width) * 2 - 1, ny = ((e.clientY - b.top) / b.height) * 2 - 1;
      ry(nx * 12);
      rx(-ny * 7);
      r.style.setProperty('--mx', `${((nx + 1) / 2) * 100}%`);
      r.style.setProperty('--my', `${((ny + 1) / 2) * 100}%`);
    };
    const leave = () => (ry(0), rx(0));
    r.addEventListener('pointermove', move);
    r.addEventListener('pointerleave', leave);
    return () => (r.removeEventListener('pointermove', move), r.removeEventListener('pointerleave', leave));
  }, [item.slug]);

  const sweep = (delay = 0) => {
    if (!sheen.current || reducedMotion()) return;
    gsap.fromTo(sheen.current, { backgroundPosition: '130% 0%' }, { backgroundPosition: '-30% 0%', duration: 1.2, ease: 'power2.inOut', delay });
  };
  useEffect(() => sweep(0.5), [item.slug]);

  // Finish change: the giant word slides by, the backdrop washes, and the type-specific move plays.
  useEffect(() => {
    const prev = shown.current;
    if (prev === index) return;
    shown.current = index;
    const rm = reducedMotion();
    const wp = words.current[prev], wn = words.current[index];
    if (rm) {
      words.current.forEach((el, i) => el && gsap.set(el, { autoAlpha: i === index ? 1 : 0, yPercent: 0 }));
      setBase(index);
      return;
    }
    if (wp) gsap.to(wp, { yPercent: -70, autoAlpha: 0, duration: 0.55, ease: 'power2.in' });
    if (wn) gsap.fromTo(wn, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'power3.out', delay: 0.1 });
    sweep(0.35);
    transitions(prev, index);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  /** One move per product type. Overlays live in `fx` and are cleared when the move lands. */
  function transitions(prev: number, next: number) {
    const stage = fx.current, piece = float.current;
    const done = () => setBase(next);
    const k = item.kind;
    if (isMaterial && stage) {
      const strip = STRIPS[k];
      if (strip) {
        // Strips with the old finish on the front and the new one on the back, turned in sequence.
        stage.dataset.mode = `strips-${strip.axis}`;
        stage.dataset.n = String(strip.n);
        setOverlay({ prev, next, strip });
        requestAnimationFrame(() => {
          const els = stage.querySelectorAll('.strip');
          const rot = strip.axis === 'x' ? { rotationY: 180 } : { rotationX: -180 };
          gsap.fromTo(
            els,
            { rotationY: 0, rotationX: 0 },
            {
              ...rot,
              duration: k === 'fluted' ? 0.7 : 0.85,
              ease: 'power3.inOut',
              stagger: { each: k === 'laminate' || k === 'kitchen' ? 0.045 : 0.06, from: k === 'laminate' || k === 'kitchen' ? 'edges' : 'start' },
              onComplete: () => (done(), setOverlay(null)),
            },
          );
        });
        return;
      }
      if (k === 'veneer') {
        // A new leaf is laid down along the grain, its leading edge casting a soft shadow.
        setOverlay({ prev, next });
        requestAnimationFrame(() => {
          const leaf = stage.querySelector('.leaf');
          gsap.fromTo(leaf, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'power3.inOut', onComplete: () => (done(), setOverlay(null)) });
          gsap.fromTo(stage.querySelector('.leaf-edge'), { top: '0%', opacity: 1 }, { top: '100%', opacity: 0.2, duration: 1, ease: 'power3.inOut' });
          if (tilt.current) gsap.fromTo(tilt.current, { rotationZ: 0 }, { rotationZ: 0, keyframes: [{ rotationY: -10, duration: 0.5 }, { rotationY: 0, duration: 0.8, ease: 'power3.out' }] });
        });
        return;
      }
      if (k === 'plywood') {
        // Re-stack: plies drop in one by one and press together.
        done();
        requestAnimationFrame(() => {
          const ps = stage.parentElement?.querySelectorAll('.ply-layer');
          if (ps) gsap.fromTo(ps, { y: -40, autoAlpha: 0, scaleY: 1.6 }, { y: 0, autoAlpha: 1, scaleY: 1, duration: 0.5, ease: 'back.out(2)', stagger: { each: 0.04, from: 'end' } });
        });
        return;
      }
    }
    done();
    if (!piece) return;
    if (k === 'pull') gsap.fromTo(piece, { rotation: 0 }, { keyframes: [{ rotation: 5, duration: 0.25 }, { rotation: -3.5, duration: 0.35 }, { rotation: 1.5, duration: 0.35 }, { rotation: 0, duration: 0.4 }], ease: 'sine.inOut', transformOrigin: '50% 0%' });
    else if (k === 'knob' || k === 'cabinet') gsap.fromTo(piece, { scale: 1 }, { keyframes: [{ scale: 0.94, duration: 0.15 }, { scale: 1.03, duration: 0.25 }, { scale: 1, duration: 0.35 }], ease: 'power2.out' });
    else if (k === 'lock' || k === 'safe') {
      const glow = root.current?.querySelector('.wake');
      if (glow) gsap.fromTo(glow, { opacity: 0, scale: 0.6 }, { keyframes: [{ opacity: 0.9, scale: 1, duration: 0.25 }, { opacity: 0, scale: 1.3, duration: 0.9 }], ease: 'power2.out' });
    } else if (k === 'window') {
      const streak = root.current?.querySelector('.reflection');
      if (streak) gsap.fromTo(streak, { xPercent: -120, opacity: 0.9 }, { xPercent: 120, opacity: 0.2, duration: 1.1, ease: 'power2.inOut' });
    }
  }

  const [overlay, setOverlay] = useState<{ prev: number; next: number; strip?: { n: number; axis: 'x' | 'y' } } | null>(null);
  const tint = v.hex;

  return (
    <div ref={root} className="stage-p" data-kind={item.kind} style={{ '--tint': tint } as CSSProperties}>
      <div className="stage-words" aria-hidden="true">
        {variants.map((x, i) => (
          <span key={x.name} ref={(el) => void (words.current[i] = el)} className="stage-word">{x.name}</span>
        ))}
      </div>
      <div ref={floor} className="stage-floor" aria-hidden="true" />
      <div ref={tilt} className="stage-tilt">
        <div ref={float} className="stage-float">
          {isMaterial ? (
            <div className="board" data-kind={item.kind} data-lifted={lifted}>
              {item.kind !== 'plywood' && (
                <span className="corner" aria-hidden="true">
                  <Sheet hex="#c9a77b" kind="plywood" />
                </span>
              )}
              {item.kind === 'plywood' ? (
                <div className="ply-block" key={variants[base].name}>
                  <Sheet hex="#c9a77b" kind="plywood" />
                  <div className="ply-edge" style={{ height: `${Math.min(46, 8 + parseInt(variants[base].name, 10) * 1.5)}%` }}>
                    {Array.from({ length: plies(variants[base].name) }, (_, i) => <span key={i} className="ply-layer" data-odd={i % 2 === 1} />)}
                  </div>
                </div>
              ) : (
                <Sheet hex={variants[base].hex} kind={item.kind} />
              )}
              <div ref={fx} className="board-fx">
                {overlay?.strip &&
                  Array.from({ length: overlay.strip.n }, (_, i) => (
                    <span key={i} className="strip" data-axis={overlay.strip!.axis}>
                      <span className="strip-face strip-front"><Sheet hex={variants[overlay.prev].hex} kind={item.kind} slice={{ i, n: overlay.strip!.n, axis: overlay.strip!.axis }} /></span>
                      <span className="strip-face strip-back"><Sheet hex={variants[overlay.next].hex} kind={item.kind} slice={{ i, n: overlay.strip!.n, axis: overlay.strip!.axis }} /></span>
                    </span>
                  ))}
                {overlay && !overlay.strip && (
                  <>
                    <span className="leaf"><Sheet hex={variants[overlay.next].hex} kind={item.kind} /></span>
                    <span className="leaf-edge" />
                  </>
                )}
              </div>
              {item.kind === 'fluted' && <span className="flutes" aria-hidden="true" />}
              <span className="lamp" aria-hidden="true" />
            </div>
          ) : (
            <div className="piece">
              {photo && <img src={photo} alt={item.name} draggable={false} />}
              {item.kind === 'window' && <span className="reflection" aria-hidden="true" />}
              {(item.kind === 'lock' || item.kind === 'safe') && <span className="wake" aria-hidden="true" />}
              {children}
            </div>
          )}
          <span ref={sheen} className="stage-sheen" aria-hidden="true" />
        </div>
      </div>
      {isMaterial && item.kind !== 'plywood' && (
        <button className="lift" onClick={() => setLifted((l) => !l)} aria-pressed={lifted}>
          {lifted ? 'Lay it flat' : 'Lift the corner'}
        </button>
      )}
    </div>
  );
}
