import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

const stores = [
  { name: 'Ranktel Collection, Peace Plaza', address: 'Shop B15, Peace Plaza, Loko, Orozo, Karishi, Abuja', phone: '09035831193', displayPhone: '0903 583 1193', map: 'Shop B15 Peace Plaza Loko Orozo Karishi Abuja' },
  { name: 'Ranktel Collection, Muneerat Plaza', address: 'Shop 12, Muneerat Plaza, Kurudu Phase 5, Abuja', phone: '08104396039', displayPhone: '0810 439 6039', map: 'Shop 12 Muneerat Plaza Kurudu Phase 5 Abuja' },
];

export default function OurStores() {
  const routeMeta = STATIC_ROUTES_BY_PATH['/our-stores'];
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
      <p className="eyebrow">Ranktel in Abuja</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">Visit Ranktel Collection</h1>
      <p className="mt-5 max-w-2xl text-sm leading-7 text-muted">Come and see our collection in person. Try on your favourite pieces, check the fit and fabric, and get styling advice from our team. Look good. Feel confident.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {stores.map((store) => (
          <article key={store.name} className="card-motion p-6">
            <h2 className="display text-xl">{store.name}</h2>
            <p className="mt-4 text-sm leading-7 text-neutral-300">{store.address}</p>
            <p className="mt-2 text-sm text-neutral-300"><span className="text-muted">Phone / WhatsApp:</span>{' '}<a className="text-accent hover:underline" href={`tel:+234${store.phone.slice(1)}`}>{store.displayPhone}</a></p>
            <p className="mt-2 text-sm text-neutral-300"><span className="text-muted">Opening hours:</span> Monday to Saturday, 9:00 AM to 7:00 PM</p>
            <a className="btn-cobalt mt-6" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.map)}`} target="_blank" rel="noopener noreferrer">Get Directions</a>
          </article>
        ))}
      </div>
      <section className="mt-10 border-t border-line pt-8">
        <h2 className="label text-accent">In-store services</h2>
        <ul className="mt-4 grid gap-3 text-sm text-neutral-300 sm:grid-cols-2">
          <li>Try-on before you buy</li>
          <li>Same-day pickup for online orders</li>
          <li>Easy exchanges at either shop</li>
          <li>Help with sizing and outfit ideas</li>
        </ul>
        <p className="mt-6 text-sm text-muted">Not close to a shop? <Link className="text-accent underline" to="/clothing">Order online</Link> and we will deliver to you. Questions before you visit? <Link className="text-accent underline" to="/contact-us">Message us on WhatsApp</Link>.</p>
      </section>
    </main>
  );
}
