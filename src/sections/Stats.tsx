import { CounterRoll } from '../ui/bits';
import { CATALOGUE } from '../data/catalogue';

/** Honest numbers, counted from the catalogue on their own site. */
const STATS = [
  { n: 8, label: 'product ranges under one roof' },
  { n: CATALOGUE.filter((c) => c.range === 'Tattva Designer Series').length, label: 'Tattva designer handle designs' },
  { n: CATALOGUE.filter((c) => c.range === 'Locks & safes').length, label: 'smart locks and safes' },
  { n: 5, label: 'days a week, 10 am to 8 pm' },
];

export function Stats() {
  return (
    <section className="stats" aria-label="Inspace in numbers">
      {STATS.map((s) => (
        <div key={s.label} className="stat">
          <span className="stat-n"><CounterRoll value={s.n} /></span>
          <span className="stat-label">{s.label}</span>
        </div>
      ))}
    </section>
  );
}
