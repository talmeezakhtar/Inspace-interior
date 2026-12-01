import { Link } from 'react-router-dom';
import { bySlug, money } from '../data/shop';
import { count, quote, quoteMessage, totals, unitOf, useQuote, whatsappLink } from '../lib/quote';
import { CloseIcon, WhatsAppIcon } from './icons';
import { Stepper } from './SiteHeader';
import { Thumb } from './Thumb';

/** Right-hand drawer with the quote list: adjust quantities, then send it or open the full page. */
export function QuoteDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lines = useQuote();
  const { known, onRequest } = totals(lines);
  return (
    <aside className="drawer drawer-right" data-on={open} aria-hidden={!open} inert={!open} aria-label="Quote list">
      <div className="drawer-head">
        <h2 className="drawer-title">Quote list <span>{count(lines)}</span></h2>
        <button className="hd-btn" onClick={onClose} aria-label="Close quote list"><CloseIcon /></button>
      </div>

      {lines.length === 0 ? (
        <div className="ql-empty">
          <p>Your list is empty.</p>
          <p className="muted">Add finishes and hardware as you browse; the list stays on this device until you send it.</p>
          <Link className="btn btn-solid" to="/shop" onClick={onClose}>Browse the catalogue</Link>
        </div>
      ) : (
        <>
          <ul className="ql-lines">
            {lines.map((l, i) => {
              const item = bySlug[l.slug];
              return (
                <li key={`${l.slug}-${l.variant}`} className="ql-line">
                  <Link to={`/p/${item.slug}`} onClick={onClose} className="ql-thumb"><Thumb item={item} variant={l.variant} /></Link>
                  <div className="ql-info">
                    <Link to={`/p/${item.slug}`} onClick={onClose} className="ql-name">{item.name}</Link>
                    <span className="muted">{[l.variant, unitOf(item, l.qty)].filter(Boolean).join(' · ')}</span>
                    <span className="ql-price">{item.price ? money(item.price * l.qty) : 'Price on request'}</span>
                  </div>
                  <Stepper value={l.qty} onChange={(q) => quote.setQty(i, q)} label={item.name} />
                </li>
              );
            })}
          </ul>
          <div className="ql-foot">
            <p className="ql-total">
              {known ? <><strong>{money(known)}</strong> listed</> : <strong>Prices on request</strong>}
              {known > 0 && onRequest > 0 && <span className="muted"> + {onRequest} to quote</span>}
            </p>
            <a className="btn btn-solid btn-wide" href={whatsappLink(quoteMessage(lines))} target="_blank" rel="noreferrer">
              <WhatsAppIcon /> Send list on WhatsApp
            </a>
            <Link className="btn btn-line btn-wide" to="/quote" onClick={onClose}>Add your details</Link>
          </div>
        </>
      )}
    </aside>
  );
}
