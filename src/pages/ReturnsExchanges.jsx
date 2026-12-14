import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

export default function ReturnsExchanges() {
  const routeMeta = STATIC_ROUTES_BY_PATH['/returns-exchanges'];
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
      <p className="eyebrow">Customer assistance</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Returns &amp; Exchanges</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-muted">Not the right fit? No problem. You have 7 days from the date you receive an eligible item to return or exchange it.</p>
      <div className="mt-10 max-w-3xl space-y-8 text-sm leading-7 text-neutral-300">
        <section><h2 className="label mb-3 text-accent">What can be returned or exchanged</h2><ul className="list-disc space-y-2 pl-5"><li>Items that are unworn, unwashed and in original condition.</li><li>Items with all tags attached.</li><li>Items with proof of purchase.</li></ul></section>
        <section><h2 className="label mb-3 text-accent">What cannot be returned or exchanged</h2><ul className="list-disc space-y-2 pl-5"><li>Underwear, socks and similar items.</li><li>Final sale or clearance items.</li><li>Items that show signs of wear, washing, alteration or damage.</li></ul></section>
        <section><h2 className="label mb-3 text-accent">How to exchange an item</h2><ol className="list-decimal space-y-2 pl-5"><li>Message us on WhatsApp at 0903 583 1193 with your order number and the size or item you want instead.</li><li>We check that the replacement is in stock.</li><li>Drop the item at Shop B15, Peace Plaza, Loko, Orozo, Karishi, or Shop 12, Muneerat Plaza, Kurudu Phase 5, or use a return method agreed with us.</li><li>We send out your replacement once we have checked the returned item.</li></ol></section>
        <section><h2 className="label mb-3 text-accent">How to return for a refund</h2><p>Follow the exchange steps and tell us you would like a refund. Refunds are handled under our <Link className="text-accent underline" to="/refund-policy">Refund Policy</Link>.</p></section>
        <section><h2 className="label mb-3 text-accent">Delivery costs</h2><ul className="list-disc space-y-2 pl-5"><li>We cover delivery costs for damaged, defective or wrong items.</li><li>For a change of mind or size problem, the customer covers return delivery. In-store exchanges have no extra cost.</li></ul></section>
        <section><h2 className="label mb-3 text-accent">Damaged, defective or wrong items</h2><p>Contact us within 48 hours of delivery with your order number and clear photos. We will replace the item or refund you at no extra cost.</p></section>
        <Link className="btn-cobalt inline-flex" to="/contact-us?subject=Returns%20%26%20Exchanges">Start a Return or Exchange</Link>
      </div>
    </main>
  );
}
