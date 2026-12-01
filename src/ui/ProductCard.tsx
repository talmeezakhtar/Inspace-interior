import { enquiryLink, productById, type Product } from '../data/products';
import { useUI } from '../lib/store';
import { applyFinish } from '../scene/materials';

const METALS = new Set(['pull', 'cabinet', 'knob', 'lock']);

function Swatch({ p, name, hex, on }: { p: Product; name: string; hex: string; on: boolean }) {
  const setFinish = useUI((s) => s.setFinish);
  const metal = METALS.has(p.target);
  return (
    <button
      className="swatch"
      data-on={on}
      data-metal={metal}
      style={{ ['--sw' as string]: hex }}
      aria-label={`${name} finish`}
      aria-pressed={on}
      title={name}
      onClick={() => {
        if (p.target === 'none') return;
        setFinish(p.target, name);
        applyFinish(p.target, name);
      }}
    />
  );
}

/** One product: photo from the Inspace catalogue, specs, live finish swatches, enquiry. */
export function ProductBody({ id }: { id: string }) {
  const p = productById[id];
  const current = useUI((s) => (p.target !== 'none' ? s.finishes[p.target] : undefined));
  return (
    <div className="pcard-body" key={id}>
      <div className="pcard-head">
        {p.img && <img className="pcard-img" src={p.img} alt={p.name} loading="lazy" width={72} height={72} />}
        <div>
          <p className="pcard-range">{p.range}</p>
          <h3 className="pcard-name">{p.name}</h3>
          {p.price && <p className="pcard-price">Listed at {p.price}</p>}
        </div>
      </div>
      <p className="pcard-blurb">{p.blurb}</p>
      <ul className="pcard-specs">
        {p.specs.map((s) => <li key={s}>{s}</li>)}
      </ul>
      {p.finishes && p.finishes.length > 1 && (
        <div className="pcard-finishes">
          <p>
            Finish <span>{current ?? p.finishes[0].name}</span>
          </p>
          <div className="swatches">
            {p.finishes.map((f) => <Swatch key={f.name} p={p} name={f.name} hex={f.hex} on={(current ?? p.finishes![0].name) === f.name} />)}
          </div>
        </div>
      )}
      <div className="pcard-cta">
        <a className="btn btn-solid" href={enquiryLink(p, current)} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
        {p.url && <a className="btn btn-line" href={p.url} target="_blank" rel="noreferrer">View product</a>}
      </div>
    </div>
  );
}

/** Close-up stop card: tabs for each product in the shot. */
export function ProductCard({ stop, ids, eyebrow }: { stop: string; ids: string[]; eyebrow: string }) {
  const picked = useUI((s) => s.pick[stop]);
  const setPick = useUI((s) => s.setPick);
  const id = picked && ids.includes(picked) ? picked : ids[0];
  return (
    <div className="pcard">
      <p className="copy-eyebrow">{eyebrow}</p>
      {ids.length > 1 && (
        <div className="pcard-tabs" role="tablist">
          {ids.map((i) => (
            <button key={i} role="tab" aria-selected={i === id} data-on={i === id} onClick={() => setPick(stop, i)}>
              {productById[i].range}
            </button>
          ))}
        </div>
      )}
      <ProductBody id={id} />
    </div>
  );
}
