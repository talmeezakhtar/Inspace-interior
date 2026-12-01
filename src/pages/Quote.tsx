import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { bySlug, money } from '../data/shop';
import { count, quote, quoteMessage, totals, unitOf, useQuote, whatsappLink } from '../lib/quote';
import { TrashIcon, WhatsAppIcon } from '../ui/icons';
import { Stepper } from '../ui/SiteHeader';
import { VisitPass } from '../shop/VisitPass';
import { Thumb } from '../ui/Thumb';

const WHEN = ['This week', 'This month', 'In 1 to 3 months', 'Just planning'];

/** The full quote list plus the buyer's details; sends one WhatsApp message (no backend). */
export default function Quote() {
  const lines = useQuote();
  const { known, onRequest } = totals(lines);
  const [sent, setSent] = useState(false);
  const [who, setWho] = useState('');
  useEffect(() => void (document.title = 'Your quote list · Inspace'), []);

  const details = (form: HTMLFormElement) => {
    const f = new FormData(form);
    return { name: String(f.get('name') ?? ''), place: String(f.get('place') ?? ''), when: String(f.get('when') ?? ''), note: String(f.get('note') ?? '') };
  };
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = details(e.currentTarget);
    window.open(whatsappLink(quoteMessage(lines, d)), '_blank', 'noopener');
    setWho(d.name);
    setSent(true);
  };
  const email = (form: HTMLFormElement | null) => {
    if (!form?.reportValidity()) return;
    const d = details(form);
    const body = quoteMessage(lines, d);
    setWho(d.name);
    window.location.href = `mailto:info@inspace.co.in?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  if (!lines.length)
    return (
      <section className="page page-empty">
        <h1 className="page-title">Your quote list is empty</h1>
        <p className="muted">Pick finishes and hardware as you browse, set quantities, then send the whole list to the showroom in one message.</p>
        <Link className="btn btn-solid" to="/shop">Browse the catalogue</Link>
      </section>
    );

  return (
    <section className="page quote-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-current="page">Quote list</span>
      </nav>
      <h1 className="page-title">Your quote list <span className="count">{count(lines)} {count(lines) === 1 ? 'item' : 'items'}</span></h1>

      <div className="quote-grid">
        <div>
          <ul className="ql-lines ql-lines-page">
            {lines.map((l, i) => {
              const item = bySlug[l.slug];
              return (
                <li key={`${l.slug}-${l.variant}`} className="ql-line">
                  <Link to={`/p/${item.slug}`} className="ql-thumb"><Thumb item={item} variant={l.variant} /></Link>
                  <div className="ql-info">
                    <Link to={`/p/${item.slug}`} className="ql-name">{item.name}</Link>
                    <span className="muted">{[l.variant, `per ${item.unit}`].filter(Boolean).join(' · ')}</span>
                    <span className="ql-price">{item.price ? money(item.price * l.qty) : 'Price on request'}</span>
                  </div>
                  <Stepper value={l.qty} onChange={(qty) => quote.setQty(i, qty)} label={item.name} />
                  <span className="ql-unit muted">{unitOf(item, l.qty)}</span>
                  <button className="ql-remove" onClick={() => quote.setQty(i, 0)} aria-label={`Remove ${item.name}`}><TrashIcon /></button>
                </li>
              );
            })}
          </ul>
          <p className="ql-total">
            {known ? <><strong>{money(known)}</strong> at listed prices</> : <strong>All prices on request</strong>}
            {known > 0 && onRequest > 0 && <span className="muted"> + {onRequest} item{onRequest > 1 ? 's' : ''} the showroom will price</span>}
          </p>
        </div>

        <form className="enquiry" onSubmit={send} id="quote-form">
          <h2>Send it to the showroom</h2>
          <p className="muted">The team replies on WhatsApp with prices, stock and a delivery date.</p>
          <label>
            <span>Your name</span>
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            <span>Where's the site? <em>(area or town)</em></span>
            <input name="place" placeholder="Haldwani, Nainital, Rudrapur…" />
          </label>
          <fieldset>
            <legend>When do you need it?</legend>
            <div className="chips">
              {WHEN.map((w, i) => (
                <label key={w} className="chip">
                  <input type="radio" name="when" value={w} defaultChecked={i === 1} />
                  <span>{w}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            <span>Anything else? <em>(optional)</em></span>
            <textarea name="note" rows={3} placeholder="Room sizes, a photo of your plan, delivery floor…" />
          </label>
          <button className="btn btn-solid btn-wide" type="submit"><WhatsAppIcon /> Send on WhatsApp</button>
          <button className="btn btn-line btn-wide" type="button" onClick={() => email(document.getElementById('quote-form') as HTMLFormElement)}>Email the list instead</button>
          <p className="enquiry-note" role="status">{sent ? 'Your message is ready. Press send in WhatsApp or your email app, and keep this list until the showroom replies.' : 'Nothing is sent until you press send in WhatsApp or your email app.'}</p>
        </form>
      </div>
      {sent && <VisitPass name={who} lines={lines} />}
    </section>
  );
}
