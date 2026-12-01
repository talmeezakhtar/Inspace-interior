import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { useEffect, useRef, useState } from 'react';
import { PRODUCTS, productById } from '../data/products';
import { IDX, STOPS } from '../data/tour';
import { hotEls } from '../scene/Hotspots';
import { ROOMS, tagEls } from '../scene/PlanTags';
import { snapLook } from '../scene/Snapshot';
import { CameraIcon, CloseIcon } from './icons';
import { ProductBody, ProductCard } from './ProductCard';
import { scrollToStop, skipTour } from '../lib/scroll';
import { tour, useUI } from '../lib/store';
import { reducedMotion } from '../lib/viewport';

gsap.registerPlugin(SplitText);

/** Copy for one stop. The heading rises line by line behind a mask when it becomes active. */
function Copy({ i, on }: { i: number; on: boolean }) {
  const s = STOPS[i];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!on) return;
    const el = ref.current!;
    if (reducedMotion()) return;
    if (s.kind === 'detail') {
      const tw = gsap.from(el.querySelectorAll('.copy-eyebrow, .pcard-tabs, .pcard-body > *'), {
        y: 16, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05,
      });
      return () => void tw.kill();
    }
    const split = SplitText.create(el.querySelector('h2')!, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, { yPercent: 110, duration: 0.95, ease: 'expo.out', stagger: 0.06 }),
    });
    const rest = gsap.from(el.querySelectorAll('.copy-eyebrow, .copy-body, .copy-cta'), {
      y: 14,
      opacity: 0,
      duration: 0.8,
      ease: 'expo.out',
      stagger: 0.06,
      delay: 0.15,
    });
    return () => {
      rest.kill();
      split.revert();
    };
  }, [on, s.kind]);

  if (s.kind === 'detail' && s.products)
    return (
      <div ref={ref} className="copy copy-detail" data-on={on} aria-hidden={!on} inert={!on}>
        <ProductCard stop={s.id} ids={s.products} eyebrow={s.title} />
      </div>
    );

  return (
    <div ref={ref} className="copy" data-on={on} aria-hidden={!on}>
      <p className="copy-eyebrow">{s.meta}</p>
      <h2>{s.heading}</h2>
      <p className="copy-body">{s.body}</p>
      {s.cta && (
        <div className="copy-cta">
          {s.cta.map((c, k) => (
            <a key={c.href} className={k === 0 ? 'btn btn-solid' : 'btn btn-line'} href={c.href} target="_blank" rel="noreferrer" tabIndex={on ? 0 : -1}>
              {c.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** Hotspot click: fly to the product's close-up, pick its tab there, or open it in the sheet. */
function openProduct(id: string) {
  const p = productById[id];
  const ui = useUI.getState();
  const here = ui.active >= 0 ? STOPS[ui.active] : null;
  if (here?.kind === 'detail' && here.products?.includes(id)) return ui.setPick(here.id, id);
  if (p.detail) {
    ui.setPick(p.detail, id);
    return scrollToStop(IDX[p.detail]);
  }
  ui.setSheet(id);
}

/** Side sheet (bottom sheet on phones) for products without their own close-up. */
function Sheet() {
  const id = useUI((s) => s.sheet);
  const active = useUI((s) => s.active);
  const setSheet = useUI((s) => s.setSheet);
  useEffect(() => setSheet(null), [active, setSheet]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSheet]);
  return (
    <aside className="sheet" data-on={!!id} aria-hidden={!id} inert={!id} aria-label="Product details">
      <button className="sheet-close" onClick={() => setSheet(null)} aria-label="Close"><CloseIcon /></button>
      {id && (
        <div className="pcard">
          <ProductBody id={id} />
        </div>
      )}
    </aside>
  );
}

export function Overlay() {
  const active = useUI((s) => s.active);
  const ready = useUI((s) => s.ready);
  const [shown, setShown] = useState(0);
  const bar = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (active >= 0) setShown(active);
  }, [active]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${tour.progress})`;
      // Giant wordmark: sits on the floor plan, sinks away as the walls rise.
      const h = Math.min(tour.st / 0.4, 1);
      if (word.current) {
        word.current.style.transform = `translateY(${h * 60}%)`;
        word.current.style.opacity = String(1 - h);
      }
      const hero = String(h < 0.6);
      const doc = document.documentElement;
      if (doc.dataset.hero !== hero) doc.dataset.hero = hero;
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  const s = STOPS[shown];
  return (
    <div className="overlay" data-ready={ready}>
      <div className="room-tags" aria-hidden="true">
        {ROOMS.map((r, k) => (
          <div key={r.name} className="room-tag" ref={(el) => void (tagEls[k] = el)}>
            <span>{r.name}</span>
            {r.dims && <small>{r.dims}</small>}
          </div>
        ))}
      </div>
      <div className="hotspots">
        {PRODUCTS.map((p, k) => (
          <button
            key={p.id}
            className="hotspot"
            data-on="false"
            ref={(el) => void (hotEls[k] = el)}
            onClick={() => openProduct(p.id)}
            aria-label={`${p.name}: details and finishes`}
          >
            <span className="hotspot-dot" />
            <span className="hotspot-label">{p.range}</span>
          </button>
        ))}
      </div>
      <Sheet />
      <div className="overlay-inner">
        <div ref={word} className="hero-word" aria-hidden="true">
          <span>Inspace</span>
        </div>
        <div className="copies">
          {STOPS.map((_, i) => (
            <Copy key={i} i={i} on={ready && active === i} />
          ))}
        </div>

        <div className="chapter" aria-live="polite">
          <span className="chapter-num" key={s.chapter}>{s.chapter}</span>
          <span className="chapter-title">{s.title}</span>
          <span className="chapter-bar"><span ref={bar} /></span>
        </div>

        <button className="skip" onClick={skipTour} data-hide={shown === STOPS.length - 1}>
          Skip the tour
          <span className="skip-line" aria-hidden="true" />
        </button>

        <button className="snap" onClick={snapLook} aria-label="Save this look as an image">
          <CameraIcon /> <span>Save this look</span>
        </button>

        <nav className="rail" aria-label="Rooms">
          {STOPS.map((st, i) => st.kind === 'detail' ? null : (
            <button key={st.id} onClick={() => scrollToStop(i)} data-on={s.chapter === st.chapter} aria-label={st.title}>
              <span className="rail-label">{st.title.replace('The ', '')}</span>
              <span className="rail-dot" />
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
