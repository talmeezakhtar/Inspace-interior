import type { CSSProperties } from 'react';
import CardDeck from './CardDeck';

const U = 'https://inspace.co.in/wp-content/uploads/';
/** Room photos from inspace.co.in; captions describe the room, not who fitted it. */
const SLIDES = [
  { image: `${U}2023/02/c3.jpg`, title: 'Kitchen', caption: 'Wood-grain shutters, slate uppers', alt: 'A U-shaped kitchen with wood-grain lower shutters and slate wall units' },
  { image: `${U}2023/02/c7.jpg`, title: 'Living', caption: 'Herringbone floor, slate wall', alt: 'A living and dining room with a herringbone wooden floor' },
  { image: `${U}2023/03/banners2.jpg`, title: 'Bedroom', caption: 'Veneer panelling, wide sliders', alt: 'A bedroom with timber panelling and large sliding windows' },
  { image: `${U}2023/02/c5.jpg`, title: 'Veneers', caption: 'Choosing the leaf', alt: 'A fan of veneer samples in different species' },
  { image: `${U}2023/03/banners1.jpg`, title: 'Windows', caption: 'Slim frames, more light', alt: 'A room with slim-framed windows' },
];

/** Inspiration deck (ported from jasmine-portfolio's card deck): throw a print to see the next room. */
export function Ideas() {
  return (
    <section className="ideas" aria-labelledby="ideas-title">
      <div className="ideas-copy">
        <h2 id="ideas-title" className="section-title">Ideas for your rooms.</h2>
        <p className="lead">Throw a print aside for the next room. Every finish you spot is in the catalogue or on the showroom wall.</p>
      </div>
      <CardDeck
        slides={SLIDES}
        variant="polaroid"
        height="min(78svh, 640px)"
        cardWidth="min(78vw, 460px)"
        aspect="5 / 4"
        scatter={7}
        autoplay={0}
        background="transparent"
        ink="#141210"
        ariaLabel="Room ideas"
        style={{ '--font-hand': "'Cormorant Garamond', Georgia, serif" } as CSSProperties}
      />
    </section>
  );
}
