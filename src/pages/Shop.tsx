import { useMemo, useRef, useEffect, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { money, RANGES, rangeName, SHOP, type RangeId, type ShopItem } from '../data/shop';
import { quote } from '../lib/quote';
import { PlusIcon, SearchIcon } from '../ui/icons';
import { SheetEstimator } from '../shop/SheetEstimator';
import { Thumb } from '../ui/Thumb';
import { toast } from '../ui/Toast';

type Sort = 'featured' | 'az' | 'price';

/** One listing card (after Tessara): hover a finish dot to preview it on the card, add in one tap. */
function Card({ item }: { item: ShopItem }) {
  const [v, setV] = useState(item.variants?.[0]?.name);
  const more = (item.variants?.length ?? 0) - 6;
  return (
    <li className="card">
      <Link to={`/p/${item.slug}${v && v !== item.variants?.[0]?.name ? `?v=${encodeURIComponent(v)}` : ''}`} className="card-media">
        <Thumb item={item} variant={v} />
      </Link>
      <div className="card-body">
        <Link to={`/p/${item.slug}`} className="card-name">{item.name}</Link>
        <p className="card-meta">{item.price ? money(item.price) : 'Price on request'}<span> · per {item.unit}</span></p>
        {item.variants && item.variants.length > 1 && (
          <div className="card-dots" role="group" aria-label={`${item.variantLabel} options`}>
            {item.variants.slice(0, 6).map((x) => (
              <button
                key={x.name}
                className="dot"
                data-on={x.name === v}
                style={{ ['--sw' as string]: x.hex }}
                onMouseEnter={() => setV(x.name)}
                onFocus={() => setV(x.name)}
                onClick={() => setV(x.name)}
                aria-label={x.name}
                aria-pressed={x.name === v}
              />
            ))}
            {more > 0 && <span className="dot-more">+{more}</span>}
          </div>
        )}
      </div>
      <button
        className="card-add"
        onClick={() => {
          quote.add(item.slug, v);
          toast(`${item.name}${v ? ` · ${v}` : ''} added to your list`);
        }}
        aria-label={`Add ${item.name}${v ? `, ${v}` : ''} to the quote list`}
      >
        <PlusIcon />
      </button>
    </li>
  );
}

export default function Shop() {
  const { range } = useParams<{ range?: RangeId }>();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const sort = (params.get('sort') as Sort) ?? 'featured';
  const search = useRef<HTMLInputElement>(null);
  const r = RANGES.find((x) => x.id === range);

  useEffect(() => {
    if (params.get('search')) search.current?.focus();
  }, [params]);
  useEffect(() => {
    document.title = `${r ? r.name : 'Shop'} · Inspace, Haldwani`;
  }, [r]);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = SHOP.filter((i) => (!range || i.range === range) && (!term || `${i.name} ${rangeName(i.range)} ${i.kind} ${i.variants?.map((v) => v.name).join(' ')}`.toLowerCase().includes(term)));
    if (sort === 'az') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'price') return [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    return list;
  }, [range, q, sort]);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    next.delete('search');
    setParams(next, { replace: true });
  };

  if (range && !r) return <Navigate to="/shop" replace />; // old or mistyped range link

  return (
    <section className="page shop">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <Link to="/shop" aria-current={!r ? 'page' : undefined}>Shop</Link>
        {r && <span aria-current="page">{r.name}</span>}
      </nav>
      <header className="shop-head">
        <h1 className="page-title">
          {r ? r.name : 'Everything we stock'} <span className="count">{items.length} {items.length === 1 ? 'piece' : 'pieces'}</span>
        </h1>
        {r && <p className="lead">{r.line}</p>}
      </header>

      <div className="shop-bar">
        <nav className="tabs" aria-label="Ranges">
          <Link to={`/shop${params.toString() ? `?${params}` : ''}`} data-on={!range}>All</Link>
          {RANGES.map((x) => (
            <Link key={x.id} to={`/shop/${x.id}${params.toString() ? `?${params}` : ''}`} data-on={x.id === range}>{x.name}</Link>
          ))}
        </nav>
        <div className="shop-tools">
          <label className="search">
            <SearchIcon />
            <span className="sr-only">Search</span>
            <input ref={search} type="search" value={q} placeholder="Search: leaf, walnut, smart lock…" onChange={(e) => setParam('q', e.target.value)} />
          </label>
          <label className="sort">
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setParam('sort', e.target.value === 'featured' ? '' : e.target.value)}>
              <option value="featured">Featured</option>
              <option value="az">A to Z</option>
              <option value="price">Listed price first</option>
            </select>
          </label>
        </div>
      </div>

      {(range === 'plywood' || range === 'laminates' || range === 'kitchens') && <SheetEstimator />}

      {items.length === 0 ? (
        <div className="page-empty">
          <p className="lead">Nothing matches “{q}”.</p>
          <p className="muted">Try a design name like Birdie, a species like teak, or a range like laminates.</p>
          <button className="btn btn-line" onClick={() => setParam('q', '')}>Clear the search</button>
        </div>
      ) : (
        <ul className="grid" key={`${range}-${sort}`}>
          {items.map((i) => <Card key={i.slug} item={i} />)}
        </ul>
      )}
    </section>
  );
}
