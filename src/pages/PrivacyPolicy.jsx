import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

export default function PrivacyPolicy() {
  const routeMeta = STATIC_ROUTES_BY_PATH['/privacy-policy'];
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
      <h1 className="display mt-3 text-4xl sm:text-6xl">Privacy Policy</h1>
      <div className="mt-10 max-w-3xl space-y-8 text-sm leading-7 text-neutral-300">
        <p>Ranktel Collection, operated by Ranktel Global Resources Limited, respects customer privacy and uses information only to provide, fulfil and improve its services.</p>
        <section><h2 className="label mb-3 text-accent">Information we collect</h2><p>We collect the contact, delivery and account information customers provide when placing an order or creating an account, as well as order and service information needed to process purchases.</p></section>
        <section><h2 className="label mb-3 text-accent">How we use information</h2><p>We use customer information to process orders, arrange delivery or pickup, provide order updates, respond to enquiries, prevent fraud and improve the shopping experience.</p></section>
        <section><h2 className="label mb-3 text-accent">Payments</h2><p>Online payments are processed through supported payment providers. Ranktel does not intentionally store full payment card details.</p></section>
        <section><h2 className="label mb-3 text-accent">Sharing and retention</h2><p>Information may be shared with necessary delivery, payment or support providers only as required to complete a service. Final retention periods and approved third-party data practices are being confirmed.</p></section>
        <section><h2 className="label mb-3 text-accent">Customer choices</h2><p>Customers may contact us to ask about information associated with their order or account, subject to identity verification and applicable law.</p></section>
        <section><h2 className="label mb-3 text-accent">Contact</h2><p>Ranktel Global Resources Limited<br />Shop B15, Peace Plaza, Loko, Orozo, Karishi, Abuja<br />Phone / WhatsApp: 0903 583 1193 / 0810 439 6039</p></section>
      </div>
    </main>
  );
}
