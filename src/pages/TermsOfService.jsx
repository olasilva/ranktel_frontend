import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

export default function TermsOfService() {
  const routeMeta = STATIC_ROUTES_BY_PATH['/terms-of-service'];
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
      <p className="eyebrow">Legal</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Terms of Service</h1>
      <div className="mt-10 max-w-3xl space-y-8 text-sm leading-7 text-neutral-300">
        <p>These terms govern use of the Ranktel Collection website and purchases made from Ranktel Global Resources Limited. By placing an order, you agree to these terms and any policy linked at checkout.</p>
        <section><h2 className="label mb-3 text-accent">Orders and availability</h2><p>Prices are displayed in Nigerian naira. Availability and prices may change before an order is confirmed. We may cancel or decline an order if an item is unavailable, payment is not confirmed or the order appears fraudulent.</p></section>
        <section><h2 className="label mb-3 text-accent">Payment</h2><p>Online checkout uses supported payment options, including Paystack where available. Pay-at-store is available for qualifying store-pickup orders. An order is not confirmed until the applicable payment or reservation process is complete.</p></section>
        <section><h2 className="label mb-3 text-accent">Delivery and pickup</h2><p>Delivery estimates and fees depend on location and are shown before payment. Store pickup is available at the Ranktel locations listed on the Our Stores page.</p></section>
        <section><h2 className="label mb-3 text-accent">Returns and refunds</h2><p>Eligible returns and exchanges are governed by the Returns & Exchanges and Refund Policy pages.</p></section>
        <section><h2 className="label mb-3 text-accent">Product information</h2><p>We aim to present accurate product descriptions and images. Screen settings may affect how colours appear. Sizes should be checked before purchase.</p></section>
        <section><h2 className="label mb-3 text-accent">Contact</h2><p>Phone / WhatsApp: 0903 583 1193 / 0810 439 6039<br />Ranktel Global Resources Limited, Abuja, Nigeria</p></section>
      </div>
    </main>
  );
}
