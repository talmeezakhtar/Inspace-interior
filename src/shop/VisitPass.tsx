import { bySlug } from '../data/shop';
import { lineText, type Line } from '../lib/quote';

/**
 * A printed showroom pass after a list is sent (idea from the admit-one tickets in hoops-site and
 * Vibe & Pixel): the list summary and hours, to screenshot and show at the counter.
 */
export function VisitPass({ name, lines }: { name: string; lines: Line[] }) {
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const shown = lines.slice(0, 5);
  return (
    <figure className="pass" aria-label="Showroom visit pass">
      <div className="pass-main">
        <p className="pass-kind">Showroom visit pass</p>
        <p className="pass-name">{name || 'Your list'}</p>
        <ul>
          {shown.map((l) => <li key={`${l.slug}${l.variant}`}>{lineText(l)}</li>)}
          {lines.length > shown.length && <li className="muted">and {lines.length - shown.length} more</li>}
        </ul>
      </div>
      <div className="pass-stub">
        <span className="pass-word">Inspace</span>
        <span>Haldwani</span>
        <span>Mon to Fri · 10 to 8</span>
        <span>{today}</span>
        <span className="pass-count">{lines.reduce((n, l) => n + l.qty, 0)} items · {new Set(lines.map((l) => bySlug[l.slug].range)).size} ranges</span>
      </div>
      <figcaption className="muted">Screenshot this and show it at the counter.</figcaption>
    </figure>
  );
}
