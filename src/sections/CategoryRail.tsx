import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from '../ui/icons';
import { CATEGORIES } from '../data/catalogue';
import { finePointer } from '../lib/viewport';

const LAMINATE_SWATCHES = ['#7c8a76', '#e7e0d0', '#303031', '#a65b3f', '#2b3a50'];

/** Full-bleed horizontal slides, one per range, with an n / 8 counter (after Grapa Studio). */
export function CategoryRail() {
  const track = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = track.current!;
    const onScroll = () => setN(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener('scroll', onScroll, { passive: true });
    // Drag to scroll with a mouse; touch keeps native swiping.
    if (!finePointer()) return () => el.removeEventListener('scroll', onScroll);
    let down = false, x0 = 0, s0 = 0;
    const dn = (e: PointerEvent) => ((down = true), (x0 = e.clientX), (s0 = el.scrollLeft), el.classList.add('dragging'));
    const mv = (e: PointerEvent) => down && (el.scrollLeft = s0 - (e.clientX - x0));
    const up = () => {
      if (!down) return;
      down = false;
      el.classList.remove('dragging');
      el.scrollTo({ left: Math.round(el.scrollLeft / el.clientWidth) * el.clientWidth, behavior: 'smooth' });
    };
    el.addEventListener('pointerdown', dn);
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointerdown', dn);
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  const go = (d: number) => {
    const el = track.current!;
    el.scrollTo({ left: Math.max(0, Math.min(CATEGORIES.length - 1, n + d)) * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <section className="rail-section" aria-roledescription="carousel" aria-labelledby="rail-title">
      <div className="rail-head">
        <h2 id="rail-title" className="section-title">Eight ranges, one showroom.</h2>
      </div>
      <div ref={track} className="cat-track" data-cursor="Drag" tabIndex={0} onKeyDown={(e) => (e.key === 'ArrowRight' ? go(1) : e.key === 'ArrowLeft' ? go(-1) : null)}>
        {CATEGORIES.map((c, i) => (
          <article key={c.name} className="cat-slide" data-on={i === n} aria-label={`${i + 1} of ${CATEGORIES.length}: ${c.name}`} data-kind={c.img ? 'photo' : c.tex ? 'tex' : 'swatch'}>
            {c.img && <img src={c.img} alt="" loading="lazy" draggable={false} />}
            {c.tex && <div className="cat-tex" style={{ backgroundImage: `url(${c.tex})` }} />}
            {!c.img && !c.tex && (
              <div className="cat-swatches">
                {LAMINATE_SWATCHES.map((h) => <span key={h} style={{ background: h }} />)}
              </div>
            )}
            <div className="cat-copy">
              <h3>{c.name}</h3>
              <p>{c.line}</p>
              <Link to={c.href} className="cat-link">Shop {c.name.toLowerCase()} <ArrowRight /></Link>
            </div>
          </article>
        ))}
      </div>
      <div className="cat-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${(n + 1) / CATEGORIES.length})` }} />
      </div>
      <div className="cat-ui">
        <button onClick={() => go(-1)} aria-label="Previous range" disabled={n === 0}>
          <ArrowLeft />
        </button>
        <span className="cat-count"><em>{n + 1}</em> / {CATEGORIES.length}</span>
        <button onClick={() => go(1)} aria-label="Next range" disabled={n === CATEGORIES.length - 1}>
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
