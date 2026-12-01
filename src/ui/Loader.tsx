import { useProgress } from '@react-three/drei';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { tour, useUI } from '../lib/store';
import { reducedMotion } from '../lib/viewport';

const LAYERS = 7;
const label = (v: number) =>
  v < 30 ? 'Cutting veneers' : v < 60 ? 'Pressing plywood' : v < 90 ? 'Fitting hardware' : 'Opening the door';

/**
 * Stage 2 + 3 of the loading sequence. Seven ply layers fill with real progress (scene assets,
 * fonts, first frame), an italic counter runs 00 → 100, then the layers split apart to reveal.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(0);
  const [gone, setGone] = useState(false);
  const sceneOk = useUI((s) => s.sceneOk);
  const setReady = useUI((s) => s.setReady);
  const { active, progress, total } = useProgress();
  const [fonts, setFonts] = useState(false);
  const shown = useRef({ v: 0 });
  const start = useRef(performance.now());

  useEffect(() => {
    document.fonts.ready.then(() => setFonts(true));
  }, []);

  // Real progress: three.js assets weigh 70%, fonts 15%, the first rendered frame 15%.
  const assets = total === 0 ? (active ? 0 : 1) : progress / 100;
  const target = Math.round(assets * 70 + (fonts ? 15 : 0) + (sceneOk ? 15 : 0));
  const done = target >= 100;

  useEffect(() => {
    // Never shorter than 1.2 s; once everything is in, run out to 100 quickly.
    const elapsed = (performance.now() - start.current) / 1000;
    const dur = done ? Math.max(0.5, 1.2 - elapsed) : 1.4;
    const tw = gsap.to(shown.current, {
      v: target,
      duration: dur,
      ease: done ? 'power2.out' : 'power1.out',
      onUpdate: () => setV(Math.round(shown.current.v)),
    });
    return () => void tw.kill();
  }, [target, done]);

  useEffect(() => {
    if (v < 100 || gone) return;
    document.getElementById('poster')?.classList.add('gone');
    const el = root.current!;
    const reduced = reducedMotion();
    const tl = gsap.timeline({ onComplete: () => setGone(true) });
    tl.call(setReady);
    if (reduced) {
      tour.intro = 1;
      tl.to(el, { opacity: 0, duration: 0.4 });
    } else {
      tl.to(el.querySelectorAll('.ply'), {
        xPercent: (k) => (k % 2 ? -104 : 104),
        duration: 1.1,
        ease: 'expo.inOut',
        stagger: 0.045,
      })
        .to(el.querySelectorAll('.loader-meta, .loader-brand'), { opacity: 0, y: 12, duration: 0.4 }, 0)
        .set(el, { pointerEvents: 'none' }, 0.4);
      gsap.to(tour, { intro: 1, duration: 2.2, ease: 'expo.out', delay: 0.25 });
    }
    return () => void tl.kill();
  }, [v, gone, setReady]);

  if (gone) return null;
  return (
    <div ref={root} className="loader" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label="Loading the home">
      <div className="plies">
        {Array.from({ length: LAYERS }, (_, k) => (
          <div key={k} className="ply" data-on={v >= ((LAYERS - k) / LAYERS) * 100 - 2} />
        ))}
      </div>
      <p className="loader-brand">
        <span>Inspace</span> Plywood &amp; Hardware · Haldwani
      </p>
      <div className="loader-meta">
        <span className="loader-count">{String(v).padStart(2, '0')}</span>
        <span className="loader-label">{label(v)}…</span>
      </div>
    </div>
  );
}
