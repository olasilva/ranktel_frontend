import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

export default function RefundPolicy() {
  const routeMeta = STATIC_ROUTES_BY_PATH['/refund-policy'];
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
      <p className="eyebrow">Ranktel Collection</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Refund Policy</h1>
      <p className="mt-5 text-sm text-muted">Operated by Ranktel Global Resources Limited</p>
      <div className="mt-10 max-w-3xl space-y-8 text-sm leading-7 text-neutral-300">
        <p>We want you to be happy with every purchase. This policy explains when and how you can request a refund.</p>
        <section><h2 className="label mb-3 text-accent">Eligibility for a refund</h2><ul className="list-disc space-y-2 pl-5"><li>You received an item that is damaged, defective or different from what you ordered.</li><li>You returned an eligible item within 7 days of delivery and it passed inspection.</li><li>We are unable to fulfil your order, for example because it is out of stock, and you prefer a refund to a replacement.</li></ul></section>
        <section><h2 className="label mb-3 text-accent">Conditions for returned items</h2><ul className="list-disc space-y-2 pl-5"><li>Unworn, unwashed and unaltered.</li><li>In original condition with all tags attached.</li><li>Returned with proof of purchase: order number or receipt.</li></ul></section>
        <section><h2 className="label mb-3 text-accent">Items that cannot be refunded</h2><ul className="list-disc space-y-2 pl-5"><li>Items marked as final sale or clearance.</li><li>Underwear, socks and other items that cannot be returned for hygiene reasons.</li><li>Items that have been worn, washed, altered or damaged after delivery.</li><li>Items returned after the return window has closed.</li></ul></section>
        <section><h2 className="label mb-3 text-accent">How to request a refund</h2><ol className="list-decimal space-y-2 pl-5"><li>Contact us within 7 days of receiving your order on WhatsApp at 0903 583 1193.</li><li>Provide your order number, the item concerned and the reason. Include photos for damaged or wrong items.</li><li>We will confirm whether your request is approved and explain how to return the item.</li><li>Return the item to one of our shops or use the method we confirm with you.</li></ol></section>
        <section><h2 className="label mb-3 text-accent">Refund processing</h2><ul className="list-disc space-y-2 pl-5"><li>We notify you after we receive and inspect the item.</li><li>Approved refunds are paid within 5 to 10 working days.</li><li>Refunds go back to the original payment method, or by bank transfer to an account you provide.</li><li>Delivery fees are non-refundable unless the item was damaged, defective or wrong.</li></ul></section>
        <section><h2 className="label mb-3 text-accent">Contact us</h2><p>Ranktel Global Resources Limited<br />Shop B15, Peace Plaza, Loko, Orozo, Karishi, Abuja<br />Phone / WhatsApp: 0903 583 1193 / 0810 439 6039</p></section>
      </div>
    </main>
  );
}
