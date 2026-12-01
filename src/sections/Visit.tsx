import { useState, type FormEvent } from 'react';
import { MAPS, PHONE, WHATSAPP } from '../data/tour';

const INTERESTS = ['Plywood', 'Veneers', 'Laminates', 'Kitchens', 'Wooden flooring', 'Windows', 'Decoratives', 'Hardware'];

/**
 * Showroom details and an enquiry form. No backend: the form writes a WhatsApp message to the
 * store, which is how most of their customers already reach them.
 */
export function Visit() {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const picked = f.getAll('interest').join(', ') || 'your products';
    const text = `Hi Inspace, I'm ${f.get('name')}. I'm interested in ${picked}.${f.get('message') ? ` ${f.get('message')}` : ''}`;
    window.open(`${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    setSent(true);
  };

  return (
    <section id="visit" className="visit" aria-labelledby="visit-title">
      <div className="visit-main">
        <h2 id="visit-title" className="section-title">Touch it before you choose it.</h2>
        <dl className="visit-facts">
          <div><dt>Where</dt><dd>Inspace Plywood &amp; Hardware, Haldwani, Uttarakhand</dd></div>
          <div><dt>When</dt><dd>Monday to Friday, 10 am to 8 pm</dd></div>
          <div><dt>Call</dt><dd><a href={PHONE}>+91 89582 00063</a></dd></div>
          <div><dt>Email</dt><dd><a href="mailto:info@inspace.co.in">info@inspace.co.in</a></dd></div>
          <div><dt>Brands</dt><dd>Tattva Designer Series, Voltec, smart locks and safes</dd></div>
        </dl>
        <div className="visit-map">
          <iframe
            title="Map of Inspace, Haldwani"
            src="https://www.google.com/maps?q=Inspace%20Plywood%20%26%20Hardware%20Haldwani&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a href={MAPS} target="_blank" rel="noreferrer" className="btn btn-line">Get directions</a>
        </div>
      </div>

      <form className="enquiry" onSubmit={submit}>
        <h3>Plan a visit or ask a question</h3>
        <label>
          <span>Your name</span>
          <input name="name" required autoComplete="name" />
        </label>
        <fieldset>
          <legend>I'm interested in</legend>
          <div className="chips">
            {INTERESTS.map((i) => (
              <label key={i} className="chip">
                <input type="checkbox" name="interest" value={i} />
                <span>{i}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          <span>Anything we should know? <em>(optional)</em></span>
          <textarea name="message" rows={3} placeholder="Room sizes, timeline, a photo of your plan…" />
        </label>
        <button className="btn btn-solid" type="submit">Send on WhatsApp</button>
        <p className="enquiry-note">{sent ? 'WhatsApp opened with your message. Hit send there and we will reply.' : 'Opens WhatsApp with your message ready to send.'}</p>
      </form>
    </section>
  );
}
