import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { RANGES, SHOP } from '../data/shop';
import { count, useQuote } from '../lib/quote';
import { CloseIcon, ListIcon, MenuIcon, MinusIcon, PlusIcon, SearchIcon } from './icons';
import { QuoteDrawer } from './QuoteDrawer';

/** Quantity control (after hoops-site's Stepper). */
export function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="One less"><MinusIcon /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="One more"><PlusIcon /></button>
    </div>
  );
}

/**
 * Site header (after Tessara): showroom bar, Menu drawer with every range, the wordmark,
 * search, and the quote list with its live count.
 */
export function SiteHeader() {
  const lines = useQuote();
  const n = count(lines);
  const [menu, setMenu] = useState(false);
  const [list, setList] = useState(false);
  const [bump, setBump] = useState(false);
  const prev = useRef(n);
  const { pathname } = useLocation();

  // The count badge pops when something is added.
  useEffect(() => {
    if (n > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 450);
      prev.current = n;
      return () => clearTimeout(t);
    }
    prev.current = n;
  }, [n]);
  useEffect(() => (setMenu(false), setList(false)), [pathname]);
  // Other parts of the page (Add buttons) open the list through this event.
  useEffect(() => {
    const open = () => setList(true);
    window.addEventListener('quote:open', open);
    return () => window.removeEventListener('quote:open', open);
  }, []);

  return (
    <>
      <p className="announce">
        Showroom open Monday to Friday, 10 am to 8 pm · Haldwani · <a href="tel:+918958200063">+91 89582 00063</a>
      </p>
      <header className="header">
        <button className="hd-btn" onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="site-menu">
          <MenuIcon /> <span className="hd-label">Menu</span>
        </button>
        <Link className="brand" to="/" aria-label="Inspace home">
          <span className="brand-word">Inspace</span>
        </Link>
        <div className="hd-right">
          <Link className="hd-btn hd-search" to="/shop?search=1" aria-label="Search the catalogue">
            <SearchIcon />
          </Link>
          <button className="hd-btn" onClick={() => setList(true)} aria-label={`Quote list, ${n} item${n === 1 ? '' : 's'}`}>
            <ListIcon /> <span className="hd-label">Quote list</span>
            <span className="hd-count" data-bump={bump} data-zero={n === 0}>{n}</span>
          </button>
        </div>
      </header>

      <div className="drawer-scrim" data-on={menu || list} onClick={() => (setMenu(false), setList(false))} />
      <nav id="site-menu" className="drawer drawer-left" data-on={menu} aria-hidden={!menu} inert={!menu} aria-label="Ranges">
        <div className="drawer-head">
          <span className="brand-word">Inspace</span>
          <button className="hd-btn" onClick={() => setMenu(false)} aria-label="Close menu"><CloseIcon /></button>
        </div>
        <ul className="menu-list">
          <li><NavLink to="/shop" end>Shop everything <small>{SHOP.length}</small></NavLink></li>
          {RANGES.map((r) => (
            <li key={r.id}>
              <NavLink to={`/shop/${r.id}`}>
                {r.name} <small>{SHOP.filter((i) => i.range === r.id).length}</small>
              </NavLink>
            </li>
          ))}
        </ul>
        <ul className="menu-minor">
          <li><Link to="/#tour">Walk the 3D home</Link></li>
          <li><Link to="/#materials">Material library</Link></li>
          <li><Link to="/quote">Your quote list</Link></li>
          <li><Link to="/#visit">Visit the showroom</Link></li>
        </ul>
      </nav>
      <QuoteDrawer open={list} onClose={() => setList(false)} />
    </>
  );
}
