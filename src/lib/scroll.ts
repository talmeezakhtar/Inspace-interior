import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect, type RefObject } from 'react';
import { STOPS, timeline } from '../data/tour';
import { tour, useUI } from './store';
import { classify, finePointer, isCompact, reducedMotion } from './viewport';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let current = timeline(false);
let section: HTMLElement | null = null;

/** Smooth wheel scrolling on mouse/trackpad only. Touch keeps native momentum scrolling. */
export function useSmoothScroll() {
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);
}

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.6 });
  else window.scrollTo({ top: y, behavior: reducedMotion() ? 'auto' : 'smooth' });
}

/** Jump to the start of a stop's hold. */
export function scrollToStop(i: number) {
  if (!section) return;
  const scrollable = section.offsetHeight - window.innerHeight;
  scrollToY(section.offsetTop + (current.holdStart(i) / current.total) * scrollable);
}

export function skipTour() {
  if (section) scrollToY(section.offsetTop + section.offsetHeight);
}

/** Keeps the screen-shape class (store + html[data-v]) current on every page. */
export function useViewport() {
  useEffect(() => {
    const set = () => {
      const v = classify(window.innerWidth, window.innerHeight);
      document.documentElement.dataset.v = v;
      if (v !== useUI.getState().vclass) useUI.getState().setVClass(v);
    };
    set();
    window.addEventListener('resize', set);
    return () => window.removeEventListener('resize', set);
  }, []);
}

/** Drives tour.t from the pinned tour section and keeps the viewport class current. */
export function useTourScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current!;
    section = el;
    const ui = useUI.getState();

    const layout = () => {
      const v = classify(window.innerWidth, window.innerHeight);
      if (v !== useUI.getState().vclass) ui.setVClass(v);
      current = timeline(isCompact(v));
      el.style.setProperty('--tour-len', String(current.total));
      document.documentElement.dataset.v = v;
    };
    layout();

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        tour.progress = self.progress;
        tour.t = current.toT(self.progress * current.total);
        const near = Math.round(tour.t);
        const active = Math.abs(tour.t - near) < 0.32 ? near : -1;
        if (active !== useUI.getState().active) ui.setActive(active);
      },
    });

    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        layout();
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener('resize', onResize);
    const onMove = (e: PointerEvent) => {
      tour.mx = (e.clientX / window.innerWidth) * 2 - 1;
      tour.my = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove);
    // Past the tour the header sits over light sections: give it a solid bar.
    const onScroll = () => {
      const solid = String(el.getBoundingClientRect().bottom < 80);
      if (document.documentElement.dataset.solid !== solid) document.documentElement.dataset.solid = solid;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      st.kill();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [ref]);
}

export const STOP_COUNT = STOPS.length;

if (import.meta.env.DEV) Object.assign(window, { __stop: scrollToStop, __tour: tour });
