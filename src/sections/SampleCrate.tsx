import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { bySlug, type ShopItem } from '../data/shop';
import { WhatsAppIcon } from '../ui/icons';

const FROM = ['natural-veneers', 'hpl-laminates', 'engineered-wood-flooring', 'fluted-wall-panels'];
const CHIPS = FROM.flatMap((slug) => bySlug[slug].variants!.map((v) => ({ item: bySlug[slug], v })));
const TEX: Partial<Record<ShopItem['kind'], string>> = { veneer: 'url(/tex/oak_veneer_01_diff.jpg)', flooring: 'url(/tex/wood_floor_diff.jpg)' };

/**
 * Sample crate (idea from crumb-club's record crate): flick through finish chips standing in a
 * crate like records; hover tips one forward, a click pulls it out to read and ask for.
 */
export function SampleCrate() {
  const [open, setOpen] = useState(-1);
  const c = open >= 0 ? CHIPS[open] : null;
  return (
    <section className="crate-sec" aria-labelledby="crate-title">
      <div className="crate-copy">
        <h2 id="crate-title" className="section-title">Flick through the sample crate.</h2>
        <p className="lead">{CHIPS.length} chips, the way they stand at the counter. Pull one out to ask for a real sample.</p>
        {c ? (
          <div className="crate-pick">
            <span className="thumb thumb-swatch crate-big" data-kind={c.item.kind} style={{ '--sw': c.v.hex, '--tex': TEX[c.item.kind] ?? 'none' } as CSSProperties} />
            <div>
              <p className="crate-name">{c.v.name}</p>
              <p className="muted">{c.item.name}</p>
              <div className="crate-cta">
                <a className="btn btn-ink" href={`https://wa.me/919650622273?text=${encodeURIComponent(`Hi Inspace, could I see a sample of ${c.item.name} in ${c.v.name}?`)}`} target="_blank" rel="noreferrer">
                  <WhatsAppIcon /> Ask for this sample
                </a>
                <Link className="btn btn-line-ink" to={`/p/${c.item.slug}?v=${encodeURIComponent(c.v.name)}`}>Open it</Link>
              </div>
            </div>
          </div>
        ) : (
          <p className="crate-hint muted">Hover the chips, then click one.</p>
        )}
      </div>
      <div className="crate" role="listbox" aria-label="Sample chips">
        {CHIPS.map((x, i) => (
          <button
            key={`${x.item.slug}${x.v.name}`}
            role="option"
            aria-selected={i === open}
            aria-label={`${x.v.name}, ${x.item.name}`}
            className="chip-rec"
            data-on={i === open}
            style={{ '--sw': x.v.hex, '--tex': TEX[x.item.kind] ?? 'none', '--i': i } as CSSProperties}
            data-kind={x.item.kind}
            onClick={() => setOpen(i === open ? -1 : i)}
          >
            <span className="chip-label">{x.v.name}</span>
          </button>
        ))}
        <span className="crate-front" aria-hidden="true">Inspace samples</span>
      </div>
    </section>
  );
}
