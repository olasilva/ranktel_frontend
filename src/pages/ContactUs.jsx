import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

export default function ContactUs() {
  const [sent, setSent] = useState(false);
  const [searchParams] = useSearchParams();
  const defaultSubject = searchParams.get('subject') || 'Order enquiry';

  const submit = (event) => {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  };

  const routeMeta = STATIC_ROUTES_BY_PATH['/contact-us'];

  return (
    <main className="wrap min-h-[60vh] py-16 sm:py-24">
      <Seo
        title={routeMeta.title}
        description={routeMeta.description}
        path={routeMeta.path}
        image={routeMeta.image}
        imageAlt={routeMeta.imageAlt}
        jsonLd={routeMeta.getJsonLd()}
      />
      <p className="eyebrow">Customer support</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">We would love to hear from you</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-muted">Have a question about an order, a size or a product? Our team is ready to help. Reach us through any of the channels below.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
        <aside className="space-y-5 text-sm text-neutral-300">
          <div><p className="label mb-2">Call / WhatsApp</p><a className="block text-accent hover:underline" href="https://wa.me/2349035831193" target="_blank" rel="noopener noreferrer">0903 583 1193</a><a className="mt-1 block text-accent hover:underline" href="https://wa.me/2348104396039" target="_blank" rel="noopener noreferrer">0810 439 6039</a></div>
          <div><p className="label mb-2">Instagram</p><a className="text-accent hover:underline" href="https://instagram.com/ranktel" target="_blank" rel="noopener noreferrer">@ranktel</a></div>
          <div><p className="label mb-2">TikTok</p><a className="text-accent hover:underline" href="https://www.tiktok.com/@ranktel4" target="_blank" rel="noopener noreferrer">@ranktel4</a></div>
          <div><p className="label mb-2">Business hours</p><p>Monday to Saturday, 9:00 AM to 7:00 PM</p></div>
          <div><p className="label mb-2">Visit us</p><p>Shop B15, Peace Plaza, Loko, Orozo, Karishi, Abuja</p><p className="mt-2">Shop 12, Muneerat Plaza, Kurudu Phase 5, Abuja</p></div>
        </aside>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="label">Full name<input required name="name" className="field mt-2" /></label>
          <label className="label">Email address<input required name="email" type="email" className="field mt-2" /></label>
          <label className="label">Phone number<input name="phone" type="tel" className="field mt-2" /></label>
          <label className="label">Order number<input name="order" className="field mt-2" /></label>
          <label className="label sm:col-span-2">Subject<select name="subject" defaultValue={defaultSubject} className="field mt-2"><option>Order enquiry</option><option>Delivery</option><option>Returns & Exchanges</option><option>Product or size question</option><option>Wholesale</option><option>Other</option></select></label>
          <label className="label sm:col-span-2">Message<textarea required name="message" rows="6" className="field mt-2 resize-y" /></label>
          <div className="sm:col-span-2">
            <button className="btn-cobalt" type="submit">Send Message</button>
            {sent && <p className="mt-4 text-sm text-accent" role="status">Thank you. Your message details have been prepared. Please contact us on WhatsApp while the support form is being connected.</p>}
          </div>
        </form>
      </div>
      <p className="mt-10 text-sm text-muted">Need to start a return or exchange? <Link to="/returns-exchanges" className="text-accent underline">View the returns process</Link>.</p>
    </main>
  );
}
