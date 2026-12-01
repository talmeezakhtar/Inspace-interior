import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

/**
 * How the quote list works (idea from Vibe & Pixel's how-it-works): four steps joined by a dashed
 * path that draws itself when the section scrolls in. The numbers carry the order, nothing else.
 */
const STEPS = [
  { t: 'Walk the home', d: 'See every finish fitted in a real room, and swap it yourself.', to: '/#tour', cta: 'Start the tour' },
  { t: 'Shortlist', d: 'Add finishes and hardware with quantities. The list stays on your phone.', to: '/shop', cta: 'Browse the catalogue' },
  { t: 'Send the list', d: 'One WhatsApp message or email with everything on it. The showroom replies with prices.', to: '/quote', cta: 'Open your list' },
  { t: 'Touch, then order', d: 'Bring the list to Haldwani, hold the samples, and order what you love.', to: '/#visit', cta: 'Plan a visit' },
];

export function HowItWorks() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.dataset.on = 'true', io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className="how" aria-labelledby="how-title">
      <h2 id="how-title" className="section-title">From this screen to your site, in four steps.</h2>
      <div className="how-track">
        <svg className="how-path" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength={1} d="M10 22 C 140 2, 230 38, 360 20 S 600 4, 700 22 S 900 36, 990 18" />
        </svg>
        <ol className="how-steps">
          {STEPS.map((s, i) => (
            <li key={s.t} style={{ ['--i' as string]: i }}>
              <span className="how-n" aria-hidden="true">{i + 1}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
              <Link to={s.to}>{s.cta}</Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
