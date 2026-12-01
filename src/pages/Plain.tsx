import { money, RANGES, SHOP } from '../data/shop';

/**
 * Plain, fast catalogue (after space-portfolio's /classic/): every product as static HTML, rendered
 * at build time to /catalogue/ for search engines and for phones where the 3D site is too heavy.
 */
export default function Plain() {
  return (
    <main className="plain">
      <header>
        <p><a href="/">Inspace Plywood &amp; Hardware</a> · Haldwani, Uttarakhand</p>
        <h1>The Inspace catalogue</h1>
        <p>
          Showroom open Monday to Friday, 10 am to 8 pm. Call <a href="tel:+918958200063">+91 89582 00063</a>, WhatsApp{' '}
          <a href="https://wa.me/919650622273">+91 96506 22273</a> or email <a href="mailto:info@inspace.co.in">info@inspace.co.in</a>.
        </p>
        <p><a href="/">Open the full site with the 3D home</a></p>
      </header>
      {RANGES.map((r) => {
        const items = SHOP.filter((i) => i.range === r.id);
        return (
          <section key={r.id} id={r.id}>
            <h2>{r.name}</h2>
            <p>{r.line}</p>
            <ul>
              {items.map((i) => (
                <li key={i.slug}>
                  <h3><a href={`/p/${i.slug}`}>{i.name}</a></h3>
                  <p>{i.blurb}</p>
                  <p>{i.price ? `${money(i.price)} per ${i.unit}` : `Price on request, per ${i.unit}`}</p>
                  {i.variants && i.variants.length > 1 && <p>{i.variantLabel}: {i.variants.map((v) => v.name).join(', ')}</p>}
                  <p>{i.specs.join(' · ')}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
