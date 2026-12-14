import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { getCatalog, getHome, getUpdates } from '../api.js';
import { naira } from '../format.js';
import { TONES } from '../data.js';
import Photo from '../components/Photo.jsx';
import StoreLocationLink from '../components/StoreLocationLink.jsx';
import Newsletter from '../components/Newsletter.jsx';
import { Store, Heart } from '../components/Icons.jsx';
import { useWishlist } from '../CartContext.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import Loader from '../components/Loader.jsx';
import LatestUpdatePopup from '../components/LatestUpdatePopup.jsx';
import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

const CATS = [
  ['Clothing', 'Denim, Outerwear & Tops', '/clothing', 'clothes.png'],
  ['Shoes', 'Sneakers, Mules & Slides', '/shoes', 'shopping.png'],
  ['Bags', 'Cross-Body & Travel Rig', '/bags', 'bags.png'],
  ['Accessories', 'Belts, Hardware & Caps', '/accessories', 'clothes.png'],
];
const PERKS = [
  ['Store pickup in Kurudu', 'Visit our Kurudu, Abuja hub to inspect, try on, and collect your order directly.', 'Pay at store available', 'text-cobalt'],
  ['48-hr hold guarantee', 'Reserve rare drop pieces online without pre-paying. We hold your size for 48 hours.', '48-hour reservation', 'text-accent'],
  ['Instant Paystack pay', 'Pay online with cards, bank transfers, or USSD where available through Paystack.', 'Paystack checkout', 'text-neutral-300'],
  ['Global sourcing', 'Ranktel curates products sourced from multiple markets, including China.', 'Selected for everyone', 'text-neutral-300'],
];
const SERVICE_PACKAGES = [
  { title: 'Website design & development', summary: 'A polished, mobile-friendly online home for your business.', includes: ['Business websites', 'Online stores', 'Responsive layouts'] },
  { title: 'Solar & inverter solutions', summary: 'Explore solar and backup-power options for your home or business.', includes: ['Solar system planning', 'Inverter and battery options', 'Installation support'] },
  { title: 'Branding & graphic design', summary: 'Build a consistent visual identity across your customer touchpoints.', includes: ['Logo and identity design', 'Marketing graphics', 'Brand guidelines'] },
  { title: 'Digital marketing', summary: 'Plan digital campaigns that help your business reach more customers.', includes: ['Social media content', 'Campaign planning', 'Online visibility'] },
];

export default function Home() {
  const { config } = useOutletContext();
  const servicePackagesRef = useRef(null);
  const [arrivals, setArrivals] = useState(null);
  const [updates, setUpdates] = useState(null);
  const [arrivalsError, setArrivalsError] = useState('');
  const [updatesError, setUpdatesError] = useState('');
  const [homeNotice, setHomeNotice] = useState('');
  const [announcement, setAnnouncement] = useState(null);
  const wl = useWishlist();
  const showLatestUpdate = (items) => {
    const latest = items[0];
    if (!latest) return;
    const key = `ranktel-seen-update:${latest.id || latest.title}:${latest.updatedAt || latest.createdAt || ''}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    setAnnouncement(latest);
  };
  const closeAnnouncement = useCallback(() => setAnnouncement(null), []);
  const load = async () => {
    setArrivals(null);
    setUpdates(null);
    setArrivalsError('');
    setUpdatesError('');
    setHomeNotice('');
    try {
      const result = await getHome();
      if (!Array.isArray(result.arrivals)) throw new Error('The home API returned an unexpected arrivals response.');
      setArrivals(result.arrivals);
      if (Array.isArray(result.updates)) {
        setUpdates(result.updates);
        showLatestUpdate(result.updates);
      }
      else {
        const updateResult = await getUpdates();
        if (!Array.isArray(updateResult.updates)) throw new Error('The updates API returned an unexpected response.');
        setUpdates(updateResult.updates);
        showLatestUpdate(updateResult.updates);
      }
    } catch (homeError) {
      setHomeNotice('Home highlights are unavailable; showing the latest clothing instead.');
      const [catalogResult, updateResult] = await Promise.allSettled([
        getCatalog({ category: 'clothing', sort: 'newest', page: 1, limit: 4 }),
        getUpdates(),
      ]);
      if (catalogResult.status === 'fulfilled' && Array.isArray(catalogResult.value.items)) setArrivals(catalogResult.value.items);
      else if (catalogResult.status === 'fulfilled') setArrivalsError('The catalogue API returned an unexpected response.');
      else setArrivalsError(catalogResult.reason.message || homeError.message);
      if (updateResult.status === 'fulfilled' && Array.isArray(updateResult.value.updates)) {
        setUpdates(updateResult.value.updates);
        showLatestUpdate(updateResult.value.updates);
      }
      else {
        setUpdates([]);
        setUpdatesError(updateResult.status === 'rejected' ? updateResult.reason.message : 'The updates response was unexpected.');
      }
    }
  };
  const homeSeo = STATIC_ROUTES_BY_PATH['/'];
  useEffect(() => { load(); }, []);

  return (
    <main>
      <Seo
        title={homeSeo.title}
        description={homeSeo.description}
        path={homeSeo.path}
        image={homeSeo.image}
        imageAlt={homeSeo.imageAlt}
        jsonLd={homeSeo.getJsonLd()}
      />
      {/* Hero */}
      <section className="wrap grid gap-4 py-6 lg:grid-cols-[2fr_1fr]">
        <Photo img="shopping.png" alt="Ranktel footwear season drop" priority className="reveal-left min-h-[360px] sm:min-h-[430px] lg:min-h-[520px]">
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          <div className="relative flex h-full min-h-[360px] flex-col justify-end p-5 sm:min-h-[430px] sm:p-8 lg:min-h-[520px] lg:p-10">
            <p className="label fade-in stagger-1 !text-accent">Global sourcing • Unisex style</p>
            <h1 className="display reveal-up stagger-2 mt-3 text-5xl sm:text-7xl">Wear<br />it<br /><span className="text-accent">your<br />way</span></h1>
            <p className="reveal-up stagger-3 mt-4 max-w-sm text-sm text-neutral-300">New season selections curated for effortless presence, versatile fit, and everyday style.</p>
            <div className="reveal-up stagger-4 mt-6 flex flex-wrap gap-3"><Link to="/clothing" className="btn-cobalt">Shop new arrivals →</Link><Link to="/sale" className="btn-line">Explore archive</Link></div>
          </div>
        </Photo>
        <div className="grid gap-4">
          <Tile img="clothes.png" name="Textured Denim Rig" price={85000} cta="Inspect unit" to="/clothing" />
          <Tile img="shopping.png" name="Chunky White Monolith" price={55000} cta="Secure size" to="/product/chunky-white-monolith" badge="Restocked" />
        </div>
      </section>

      <section className="wrap py-12" aria-labelledby="service-packages-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">More than websites</p>
            <h2 id="service-packages-heading" className="display mt-3 text-3xl sm:text-4xl">Services &amp; packages</h2>
            <p className="mt-3 max-w-xl text-sm text-muted">Explore website, solar, branding, and digital marketing services.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="grid h-11 w-11 place-items-center text-lg" aria-label="Scroll to previous services" onClick={() => servicePackagesRef.current?.scrollBy({ left: -servicePackagesRef.current.clientWidth * 0.8, behavior: 'smooth' })}>←</button>
            <button type="button" className="grid h-11 w-11 place-items-center text-lg" aria-label="Scroll to next services" onClick={() => servicePackagesRef.current?.scrollBy({ left: servicePackagesRef.current.clientWidth * 0.8, behavior: 'smooth' })}>→</button>
          </div>
        </div>
        <div ref={servicePackagesRef} tabIndex={0} aria-label="Service packages" className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          {SERVICE_PACKAGES.map((service, index) => (
            <article key={service.title} className="card-motion min-w-[82%] snap-start bg-panel p-5 sm:min-w-[calc((100%-1rem)/2)] lg:min-w-[calc((100%-2rem)/3)]">
              <p className="label text-accent">0{index + 1} / Service</p>
              <h3 className="mt-5 min-h-14 font-display text-lg font-bold uppercase leading-tight">{service.title}</h3>
              <p className="mt-3 min-h-12 text-sm leading-relaxed text-muted">{service.summary}</p>
              <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-neutral-300">
                {service.includes.map((item) => <li key={item} className="flex gap-2"><span className="text-accent" aria-hidden="true">+</span>{item}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap py-12" aria-labelledby="latest-updates-heading">
        <p className="eyebrow">From Ranktel</p>
        <h2 id="latest-updates-heading" className="display mt-3 text-3xl sm:text-4xl">Latest updates</h2>
        {updates === null && <Loader label="Loading updates…" className="justify-center py-10" />}
        {updatesError && <div role="status" className="py-8 text-sm text-muted">Updates are temporarily unavailable: {updatesError} <button className="text-accent underline" onClick={load}>Try again</button></div>}
        {updates?.length === 0 && !updatesError && <p className="py-8 text-sm text-muted">There are no new updates right now. Check back soon.</p>}
        {!!updates?.length && (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {updates.slice(0, 3).map((update) => (
              <article key={update.id} className="border border-line bg-panel">
                {update.image_url && <Photo img={update.image_url} alt={update.title || 'Ranktel Collection update'} className="aspect-[16/9]" />}
                <div className="p-5">
                  <p className="label">{new Date(update.updatedAt || update.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <h3 className="mt-2 font-display text-lg font-bold uppercase">{update.title}</h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">{update.body}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="wrap py-14">
        <p className="eyebrow">Architectural categorisation</p>
        <h2 className="display mt-3 text-3xl sm:text-4xl">System categories</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATS.map(([t, s, to, img], i) => (
            <ScrollReveal key={t} delay={i * 80}>
            <Link to={to} className="card-motion group block bg-panel">
              <Photo img={img} alt={t} className="aspect-[4/5]" />
              <div className="flex items-center justify-between p-4"><div><h3 className="font-display text-base font-bold uppercase tracking-wide">{t}</h3><p className="mt-1 text-[11px] text-muted">{s}</p></div><span className="text-lg transition group-hover:translate-x-1" aria-hidden>↗</span></div>
            </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="wrap py-10">
        <p className="eyebrow">Limited release archive</p>
        <h2 className="display mt-3 text-3xl sm:text-4xl">New arrivals</h2>
        {homeNotice && <p role="status" className="mt-4 text-sm text-muted">{homeNotice}</p>}
        {arrivalsError && <div className="py-12 text-center"><p className="text-muted">{arrivalsError}</p><button className="btn-line mt-3" onClick={load}>Try again</button></div>}
        {!arrivals && !arrivalsError && <Loader label="Loading arrivals…" className="justify-center py-12" />}
        {arrivals && (
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {arrivals.map((a) => (
              <ScrollReveal key={a.slug} delay={arrivals.indexOf(a) * 80}>
              <article className="card-motion relative bg-panel">
                <Link to={`/product/${a.slug}`} className="block">
                  <Photo img={a.img} alt={a.name} className="aspect-[4/5]" light />
                  <div className="p-4">
                    <p className="label !text-[9px]">{a.kicker}</p>
                    <h3 className="mt-2 min-h-[2.5rem] font-display text-sm font-medium uppercase leading-tight sm:text-base">{a.name}</h3>
                    <p className="mt-3 flex items-end justify-between gap-2"><b>{naira(a.price)}</b><span className="label !text-[9px]">{a.meta}</span></p>
                  </div>
                </Link>
                {a.badge && <span className={`absolute left-2 top-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest ${TONES[a.badge.tone]}`}>{a.badge.text}</span>}
                <button onClick={() => wl.toggle(a.slug)} aria-pressed={wl.has(a.slug)} aria-label={`Save ${a.name} to wishlist`} className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/80 ${wl.has(a.slug) ? 'text-accent' : ''}`}><Heart filled={wl.has(a.slug)} /></button>
              </article>
              </ScrollReveal>
            ))}
          </div>
        )}
        <div className="py-10 text-center"><Link to="/clothing" className="btn-line">View all new arrivals →</Link></div>
      </section>

      {/* Manifesto */}
      <section className="wrap grid items-stretch gap-8 py-14 lg:grid-cols-[1fr_1.1fr]">
        <Photo img="clothes.png" alt="Ranktel campaign" className="min-h-[420px]" />
        <div className="flex flex-col justify-center">
          <p className="eyebrow flex items-center gap-2"><i className="inline-block h-px w-6 bg-accent" />Manifesto 2026</p>
          <h2 className="display mt-4 text-3xl sm:text-5xl">“Sourced across markets.<br /><span className="text-accent">Curated for everyone.</span>”</h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">Ranktel brings together products sourced from multiple markets, including China, with a focus on versatile unisex style for everyday wear.</p>
          <div className="mt-7 flex gap-4 bg-panel p-4">
            <Photo img="clothes.png" alt="Ranktel Collection unisex streetwear editorial" className="h-28 w-24 shrink-0" />
            <dl className="flex-1 space-y-2 text-xs">
              {[['Sourcing', 'Multiple markets, including China'], ['Collection', 'Clothing, footwear & accessories'], ['Style focus', 'Unisex pieces']].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3"><dt className="label !text-[9px]">{k}</dt><dd className="text-right">{v}</dd></div>
              ))}
              <Link to="/clothing" className="label !text-white underline">View full runway editorial →</Link>
            </dl>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="bg-foot py-8">
        <div className="wrap grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PERKS.map(([t, d, tag, tone], i) => {
            const paystackUnavailable = i === 2 && config && !config.paystack;
            const title = paystackUnavailable ? 'Pay at the Kurudu store' : t;
            const description = paystackUnavailable ? 'Online payments are temporarily unavailable. Reserve your order and pay when collecting at the store.' : d;
            const label = paystackUnavailable ? 'Pickup payment available' : tag;
            return (
            <div key={t} className="flex flex-col bg-ink/50 p-4">
              <span className={i === 1 ? 'text-accent' : 'text-lav'}><Store /></span>
              <h3 className="mt-3 text-xs font-bold uppercase tracking-wider">{i === 0 ? <StoreLocationLink config={config} className="hover:text-accent">{title}</StoreLocationLink> : title}</h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">{i === 0 ? <>Visit our <StoreLocationLink config={config} className="underline hover:text-white">Kurudu, Abuja hub</StoreLocationLink> to inspect, try on, and collect your order directly.</> : description}</p>
              <p className={`mt-3 text-[9px] font-bold uppercase tracking-[0.16em] ${tone}`}>{label}</p>
            </div>
            );
          })}
        </div>
      </section>

      <Newsletter />
      {announcement && <LatestUpdatePopup update={announcement} onClose={closeAnnouncement} />}
    </main>
  );
}

function Tile({ img, name, price, cta, to, badge }) {
  return (
    <Photo img={img} alt={name} className="min-h-[250px]">
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      {badge && <span className="absolute right-3 top-3 bg-cobalt px-2 py-1 text-[9px] font-bold uppercase tracking-widest">{badge}</span>}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
        <div><h3 className="font-display text-base font-bold uppercase">{name}</h3><p className="mt-1 text-sm font-semibold text-accent">{naira(price)}</p></div>
        <Link to={to} className="label !text-white underline">{cta}</Link>
      </div>
    </Photo>
  );
}
