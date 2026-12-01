import gsap from 'gsap';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { bySlug, money, rangeName, SHOP, type ShopItem } from '../data/shop';
import { quote, quoteMessage, unitOf, whatsappLink } from '../lib/quote';
import { reducedMotion } from '../lib/viewport';
import { Stage } from '../product/Stage';
import { ArrowRight, CheckIcon, WhatsAppIcon } from '../ui/icons';
import { Stepper } from '../ui/SiteHeader';
import { Thumb } from '../ui/Thumb';
import { toast } from '../ui/Toast';

const ModelStage = lazy(() => import('../product/ModelStage').then((m) => ({ default: m.ModelStage })));

/** Five-dot meters (after Bunakar's FibreFacts). A general guide by material type, not a product claim. */
const FACTS: Partial<Record<ShopItem['kind'], [string, number][]>> = {
  laminate: [['Water', 4], ['Scratches', 5], ['Heat', 4]],
  kitchen: [['Water', 4], ['Scratches', 5], ['Heat', 4]],
  veneer: [['Water', 2], ['Scratches', 3], ['Heat', 2]],
  flooring: [['Water', 3], ['Scratches', 4], ['Heat', 3]],
  fluted: [['Water', 3], ['Scratches', 3], ['Heat', 3]],
  plywood: [['Water', 5], ['Termites', 5], ['Flatness', 4]],
};

function Meters({ rows }: { rows: [string, number][] }) {
  return (
    <dl className="meters">
      {rows.map(([k, n]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd aria-label={`${n} out of 5`}>{Array.from({ length: 5 }, (_, i) => <span key={i} data-on={i < n} />)}</dd>
        </div>
      ))}
      <p className="muted">General guide for this material type.</p>
    </dl>
  );
}

export default function Product() {
  const { slug = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const item = bySlug[slug];
  const navigate = useNavigate();
  const variants = item?.variants;
  const fromUrl = variants?.findIndex((x) => x.name === params.get('v')) ?? -1;
  const [index, setIndex] = useState(Math.max(0, fromUrl));
  const [qty, setQty] = useState(1);
  const [view, setView] = useState<'photo' | '3d'>('photo');
  const [added, setAdded] = useState(false);
  const addBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setIndex(Math.max(0, fromUrl));
    setQty(1);
    setView('photo');
    if (item) document.title = `${item.name} · ${rangeName(item.range)} · Inspace`;
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item)
    return (
      <section className="page page-empty">
        <h1 className="page-title">We couldn't find that piece.</h1>
        <Link className="btn btn-solid" to="/shop">Browse the catalogue</Link>
      </section>
    );

  const v = variants?.[index];
  const pick = (i: number) => {
    setIndex(i);
    const next = new URLSearchParams(params);
    next.set('v', variants![i].name);
    setParams(next, { replace: true });
  };
  const add = () => {
    quote.add(item.slug, v?.name, qty);
    toast(`${qty} ${unitOf(item, qty)} · ${item.name}${v ? ` · ${v.name}` : ''} added`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
    if (addBtn.current && !reducedMotion()) gsap.fromTo(addBtn.current, { scale: 0.94 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
  };
  const ask = whatsappLink(quoteMessage([{ slug: item.slug, variant: v?.name, qty }]));
  const related = SHOP.filter((i) => i.range === item.range && i.slug !== item.slug).slice(0, 4);
  const tourLink = item.tour ? `/?stop=${item.tour}${item.model ? `&pick=${item.model}` : ''}${v ? `&finish=${encodeURIComponent(v.name)}` : ''}` : null;

  return (
    <>
      <section className="page product">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <Link to={`/shop/${item.range}`}>{rangeName(item.range)}</Link>
          <span aria-current="page">{item.name}</span>
        </nav>

        <div className="product-grid">
          <div className="product-media">
            {item.model && (
              <div className="hw-toggle" role="tablist" aria-label="View">
                <button role="tab" aria-selected={view === 'photo'} data-on={view === 'photo'} onClick={() => setView('photo')}>{item.photos ? 'Photo' : 'Sample'}</button>
                <button role="tab" aria-selected={view === '3d'} data-on={view === '3d'} onClick={() => setView('3d')}>{item.photos ? '3D' : 'In the home'}</button>
              </div>
            )}
            {view === '3d' && item.model && !['veneer', 'laminate', 'flooring', 'fluted'].includes(item.kind) ? (
              <Suspense fallback={<div className="model-stage" />}>
                <ModelStage id={item.model} finish={v?.name} />
              </Suspense>
            ) : view === '3d' && tourLink ? (
              <div className="stage-cta">
                <p>See this finish fitted in the 3D home.</p>
                <Link className="btn btn-solid" to={tourLink}>Open it in the home</Link>
              </div>
            ) : (
              <Stage item={item} index={index} />
            )}
          </div>

          <div className="buy">
            <h1 className="buy-name">{item.name}</h1>
            <p className="buy-price">
              {item.price ? money(item.price) : 'Price on request'} <span className="muted">per {item.unit}</span>
            </p>
            <p className="buy-blurb">{item.blurb}</p>

            {variants && variants.length > 1 && (
              <fieldset className="buy-variants">
                <legend>{item.variantLabel} <strong>{v!.name}</strong></legend>
                <div className="swatches">
                  {variants.map((x, i) => (
                    <button
                      key={x.name}
                      className="swatch"
                      data-kind={item.kind}
                      data-metal={['pull', 'knob', 'cabinet', 'lock', 'safe'].includes(item.kind)}
                      data-text={item.kind === 'plywood'}
                      data-on={i === index}
                      style={{ ['--sw' as string]: x.hex }}
                      onClick={() => pick(i)}
                      aria-pressed={i === index}
                      aria-label={x.name}
                      title={x.name}
                    >
                      {item.kind === 'plywood' ? x.name.replace(' mm', '') : null}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="buy-qty">
              <span>Quantity</span>
              <Stepper value={qty} onChange={(n) => setQty(Math.max(1, n))} label={item.name} />
              <span className="muted">{unitOf(item, qty)}</span>
            </div>

            <div className="buy-cta">
              <button ref={addBtn} className="btn btn-ink btn-wide" onClick={add} data-added={added}>
                {added ? <><CheckIcon /> Added to your list</> : 'Add to quote list'}
              </button>
              <a className="btn btn-line-ink btn-wide" href={ask} target="_blank" rel="noreferrer"><WhatsAppIcon /> Ask about this on WhatsApp</a>
            </div>
            {added && <button className="buy-open" onClick={() => window.dispatchEvent(new Event('quote:open'))}>View your list</button>}

            <ul className="buy-specs">
              {item.specs.map((s) => <li key={s}>{s}</li>)}
              <li>Finish availability confirmed by the showroom</li>
            </ul>
            {FACTS[item.kind] && <Meters rows={FACTS[item.kind]!} />}
            {tourLink && (
              <button className="buy-tour" onClick={() => navigate(tourLink)}>
                See it in the 3D home <ArrowRight />
              </button>
            )}
            {item.url && <a className="buy-source" href={item.url} target="_blank" rel="noreferrer">On inspace.co.in</a>}
          </div>
        </div>

        {related.length > 0 && (
          <section className="related" aria-labelledby="rel-title">
            <h2 id="rel-title" className="section-sub">More in {rangeName(item.range)}</h2>
            <ul className="grid grid-4">
              {related.map((r) => (
                <li key={r.slug} className="card">
                  <Link to={`/p/${r.slug}`} className="card-media"><Thumb item={r} /></Link>
                  <Link to={`/p/${r.slug}`} className="card-name">{r.name}</Link>
                  <p className="card-meta">{r.price ? money(r.price) : 'Price on request'}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>

      {/* Phones: the order bar stays in reach (after Tessara). */}
      <div className="order-bar">
        <a className="btn btn-line-ink" href={ask} target="_blank" rel="noreferrer" aria-label="Ask on WhatsApp"><WhatsAppIcon /></a>
        <button className="btn btn-ink" onClick={add}>{added ? 'Added' : `Add${v ? ` · ${v.name}` : ''}`}</button>
      </div>
    </>
  );
}
