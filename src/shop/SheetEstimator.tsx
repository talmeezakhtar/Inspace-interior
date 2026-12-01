import { useSearchParams } from 'react-router-dom';
import { bySlug } from '../data/shop';
import { quote } from '../lib/quote';
import { toast } from '../ui/Toast';
import { estimate, type Job } from './estimate';

const JOBS: { id: Job; label: string; dims: [string, string, string?] }[] = [
  { id: 'wardrobe', label: 'Wardrobe', dims: ['Width', 'Height', 'Depth'] },
  { id: 'kitchen', label: 'Kitchen base run', dims: ['Running length', 'Height (fixed 2.8)'] },
  { id: 'panel', label: 'Wall panel', dims: ['Width', 'Height'] },
];

/**
 * How many sheets? For trade buyers (idea from Vibe & Pixel's price builder): pick a job, type sizes
 * in feet, get a starting list of plywood and laminate sheets. Choices live in the link, so a
 * forwarded link opens the same estimate.
 */
export function SheetEstimator() {
  const [p, setP] = useSearchParams();
  const spec = JOBS.find((j) => j.id === p.get('job')) ?? JOBS[0]; // an unknown ?job= falls back, never crashes
  const job = spec.id;
  const num = (k: string, def: number) => Math.min(40, Math.max(0.5, Number(p.get(k)) || def));
  const sizes = { w: num('w', 6), h: num('h', 7), d: num('d', 2) };
  const laminate = bySlug['hpl-laminates'].variants!.some((v) => v.name === p.get('lam')) ? p.get('lam')! : 'Sage';
  const lines = estimate(job, sizes, laminate);
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(p);
    n.set(k, v);
    setP(n, { replace: true });
  };

  return (
    <section className="estimator" aria-labelledby="est-title">
      <div>
        <h2 id="est-title" className="section-sub">How many sheets?</h2>
        <p className="muted">A rough count of 8 × 4 ft sheets with 10% for offcuts. The showroom checks it before you order.</p>
        <div className="chips est-jobs" role="radiogroup" aria-label="Job">
          {JOBS.map((j) => (
            <label key={j.id} className="chip">
              <input type="radio" name="job" checked={j.id === job} onChange={() => set('job', j.id)} />
              <span>{j.label}</span>
            </label>
          ))}
        </div>
        <div className="est-dims">
          {(['w', 'h', 'd'] as const).map((k, i) =>
            spec.dims[i] && !(job === 'kitchen' && k === 'h') ? (
              <label key={k}>
                <span>{spec.dims[i]} <em>ft</em></span>
                <input type="number" inputMode="decimal" min={0.5} max={40} step={0.5} value={sizes[k]} onChange={(e) => set(k, e.target.value)} />
              </label>
            ) : null,
          )}
          {job !== 'panel' && (
            <label>
              <span>Laminate</span>
              <select value={laminate} onChange={(e) => set('lam', e.target.value)}>
                {bySlug['hpl-laminates'].variants!.map((v) => <option key={v.name}>{v.name}</option>)}
              </select>
            </label>
          )}
        </div>
      </div>
      <div className="est-result" aria-live="polite">
        <ul>
          {lines.map((l) => (
            <li key={`${l.slug}${l.variant}`}>
              <strong>{l.qty}</strong>
              <span>
                {bySlug[l.slug].name} · {l.variant}
                <small>{l.what}</small>
              </span>
            </li>
          ))}
        </ul>
        <button
          className="btn btn-ink btn-wide"
          onClick={() => {
            lines.forEach((l) => quote.add(l.slug, l.variant, l.qty));
            toast(`${lines.reduce((n, l) => n + l.qty, 0)} sheets added to your list`);
          }}
        >
          Add all to quote list
        </button>
      </div>
    </section>
  );
}
