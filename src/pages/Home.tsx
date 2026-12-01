import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productById } from '../data/products';
import { IDX } from '../data/tour';
import { scrollToStop } from '../lib/scroll';
import { useUI } from '../lib/store';
import { applyFinish } from '../scene/materials';
import { useTourScroll } from '../lib/scroll';
import { useInView } from '../lib/inView';
import { Scene } from '../scene/Scene';
import { CategoryRail } from '../sections/CategoryRail';
import { HardwareWall } from '../sections/HardwareWall';
import { MaterialLibrary } from '../sections/MaterialLibrary';
import { Stats } from '../sections/Stats';
import { Visit } from '../sections/Visit';
import { FaqDrawer } from '../sections/FaqDrawer';
import { HowItWorks } from '../sections/HowItWorks';
import { Ideas } from '../sections/Ideas';
import { SampleCrate } from '../sections/SampleCrate';

const FAQ = [
  { tab: 'Visits', q: 'When is the showroom open?', a: 'Monday to Friday, 10 am to 8 pm, as listed on the Inspace website. Call +91 89582 00063 before coming on other days.' },
  { tab: 'Quote list', q: 'How does the quote list work?', a: 'Add products with a finish and quantity as you browse. The list stays on your phone or computer. When you are ready, send it on WhatsApp or by email, and the showroom replies with prices and availability.' },
  { tab: 'Prices', q: 'Why do most products say price on request?', a: 'Plywood, veneer and laminate prices change with thickness, grade and quantity, so the showroom quotes your exact list. Where Inspace lists a price online, you see it here.' },
  { tab: 'Plywood', q: 'What is BWP plywood?', a: 'Boiling-water-proof plywood is bonded with waterproof glue, which is why it is the usual choice for kitchens, bathrooms and anywhere damp. Ask at the showroom which grade suits each room.' },
  { tab: 'Finishes', q: 'Are the colours on screen exact?', a: 'Screens vary, and natural veneer changes from leaf to leaf. Use the site to shortlist, then see the real samples at the showroom or ask for one on WhatsApp.' },
  { tab: 'Hardware', q: 'Which smart locks and safes do you stock?', a: 'The YDME100NxT, YDME50NxT, YDM 4115-A, YDR 3110 and YMI 70 RB smart locks, and the YFF/420/FG2 and YFM/420/FG2 safes. Ask the showroom about fitting.' },
  { tab: 'Delivery', q: 'Do you deliver to my site?', a: 'Send your site location with your list on WhatsApp, and the showroom confirms delivery options and timing for that order.' },
];
import { Loader } from '../ui/Loader';
import { Overlay } from '../ui/Overlay';
import { ErrorBoundary, hasWebGL } from '../ui/bits';
import { Link } from 'react-router-dom';

const webgl = hasWebGL();

/** Shown where 3D can't run: the shop still works, so send people there. */
function NoThreeD() {
  useEffect(() => useUI.getState().setReady(), []);
  return (
    <div className="no3d">
      <p>This browser can't show the 3D home.</p>
      <Link className="btn btn-solid" to="/shop">Browse the catalogue instead</Link>
    </div>
  );
}

/** Home: the 3D tour, then the ranges, material library, hardware wall, numbers and the showroom. */
export default function Home() {
  const tourRef = useRef<HTMLElement>(null);
  useTourScroll(tourRef);
  const tourLive = useInView(tourRef, '100px');
  const [params] = useSearchParams();
  const ready = useUI((s) => s.ready);

  // Arriving from a product page (?stop=…&pick=…&finish=…): wear that finish and fly to it.
  useEffect(() => {
    const stop = params.get('stop');
    if (!ready || !stop || IDX[stop] === undefined) return;
    const pick = params.get('pick'), finish = params.get('finish');
    const p = pick ? productById[pick] : undefined;
    if (p && finish && p.target !== 'none' && p.finishes?.some((f) => f.name === finish)) {
      useUI.getState().setFinish(p.target, finish);
      applyFinish(p.target, finish);
    }
    if (pick) useUI.getState().setPick(stop, pick);
    const t = setTimeout(() => scrollToStop(IDX[stop]), 400);
    return () => clearTimeout(t);
  }, [ready, params]);
  useEffect(() => () => {
    // Leaving home: the header no longer sits over the tour.
    document.documentElement.dataset.hero = 'false';
    document.documentElement.dataset.solid = 'true';
  }, []);

  return (
    <>
      <Loader />
      <section id="tour" ref={tourRef} className="tour" aria-label="Walk through a home finished with Inspace materials">
        <div className="stage">
          {webgl ? (
            <ErrorBoundary fallback={<NoThreeD />}>
              <Scene live={tourLive} />
            </ErrorBoundary>
          ) : (
            <NoThreeD />
          )}
          <Overlay />
        </div>
      </section>
      <CategoryRail />
      <MaterialLibrary />
      <SampleCrate />
      <HardwareWall />
      <Stats />
      <Ideas />
      <HowItWorks />
      <FaqDrawer
        id="faq"
        cards={FAQ}
        title="Questions people ask at the counter"
        lead="Pull a card to read it. Anything else, ask on WhatsApp and a person at the showroom replies."
        drawer="Inspace · FAQ"
        askNote="Not in the drawer?"
        askLabel="Ask on WhatsApp"
        askHref="https://wa.me/919650622273?text=Hi%20Inspace%2C%20I%20have%20a%20question."
      />
      <Visit />
    </>
  );
}
