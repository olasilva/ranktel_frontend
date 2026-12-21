import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { getHome, getUpdates } from '../api.js';
import { fetchAllLiveProducts, interleaveByCategory } from '../liveCatalog.js';
import { naira } from '../format.js';
import { TONES } from '../data.js';
import Photo from '../components/Photo.jsx';
import StoreLocationLink from '../components/StoreLocationLink.jsx';
import Newsletter from '../components/Newsletter.jsx';
import { Store, Heart, ChevronLeft, ChevronRight } from '../components/Icons.jsx';
import { useWishlist } from '../CartContext.jsx';
import ScrollReveal from '../components/ScrollReveal.jsx';
import SpotlightCard from '../components/SpotlightCard.jsx';
import Loader from '../components/Loader.jsx';
import LatestUpdatePopup from '../components/LatestUpdatePopup.jsx';
import Seo from '../components/Seo.jsx';
import { STATIC_ROUTES_BY_PATH } from '../seo/siteConfig.js';

const CATS = [
  ['Clothing', 'Denim, Outerwear & Tops', '/clothing', 'clothes.jpeg'],
  ['Shoes', 'Sneakers, Mules & Slides', '/shoes', 'shopping.jpeg'],
  ['Bags', 'Cross-Body & Travel Rig', '/bags', 'bags.jpg'],
  ['Accessories', 'Belts, Hardware & Caps', '/accessories', 'belt.png'],
];
const PERKS = [
  ['Store pickup in Kurudu', 'Visit our Kurudu, Abuja hub to inspect, try on, and collect your order directly.', 'Pay at store available', 'text-cobalt'],
  ['48-hr hold guarantee', 'Reserve rare drop pieces online without pre-paying. We hold your size for 48 hours.', '48-hour reservation', 'text-accent'],
  ['Instant Paystack pay', 'Pay online with cards, bank transfers, or USSD where available through Paystack.', 'Paystack checkout', 'text-neutral-300'],
  ['Global sourcing', 'Ranktel curates products sourced from multiple markets, including China.', 'Selected for everyone', 'text-neutral-300'],
];
const EDITORIAL_HERO_SLIDES = [
  { id: 'editorial-main', img: 'shopping.jpeg', alt: 'Ranktel footwear season drop' },
  { id: 'editorial-clothing', img: 'clothes.jpeg', alt: 'Ranktel unisex clothing collection' },
  { id: 'editorial-bags', img: 'bags.jpg', alt: 'Ranktel bags and carry collection' },
];

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export default function Home() {
  const { config } = useOutletContext();
  const [arrivals, setArrivals] = useState(null);
  const [liveProducts, setLiveProducts] = useState([]);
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

    const [homeRes, liveRes] = await Promise.allSettled([
      getHome({ cache: 'no-store' }),
      fetchAllLiveProducts({ force: true }),
    ]);

    const allLive = liveRes.status === 'fulfilled' && Array.isArray(liveRes.value)
      ? liveRes.value
      : [];
    setLiveProducts(allLive);

    const liveBySlug = new Map(allLive.map((item) => [item.slug, item]));
    const mixedLive = interleaveByCategory(allLive, 8);
    const reconcile = (list) => list.map((item) => {
      const fresh = liveBySlug.get(item.slug);
      return fresh ? { ...item, ...fresh, badge: item.badge || fresh.badge } : item;
    });

    if (homeRes.status === 'fulfilled') {
      const result = homeRes.value;
      if (Array.isArray(result.arrivals) && result.arrivals.length > 0) {
        setArrivals(reconcile(result.arrivals));
      } else if (mixedLive.length > 0) {
        setArrivals(mixedLive);
      } else if (Array.isArray(result.arrivals)) {
        setArrivals(result.arrivals);
      } else {
        setArrivalsError('The home API returned an unexpected arrivals response.');
      }

      if (Array.isArray(result.updates)) {
        setUpdates(result.updates);
        showLatestUpdate(result.updates);
      } else {
        try {
          const updateResult = await getUpdates();
          if (!Array.isArray(updateResult.updates)) throw new Error('The updates API returned an unexpected response.');
          setUpdates(updateResult.updates);
          showLatestUpdate(updateResult.updates);
        } catch (updateError) {
          setUpdates([]);
          setUpdatesError(updateError.message || 'The updates response was unexpected.');
        }
      }
      return;
    }

    setHomeNotice('Home highlights are unavailable; showing the latest live products instead.');
    if (mixedLive.length > 0) {
      setArrivals(mixedLive);
    } else {
      setArrivalsError(
        (liveRes.status === 'rejected' && liveRes.reason?.message)
        || homeRes.reason?.message
        || 'Unable to load live arrivals right now.',
      );
    }

    try {
      const updateResult = await getUpdates();
      if (!Array.isArray(updateResult.updates)) throw new Error('The updates response was unexpected.');
      setUpdates(updateResult.updates);
      showLatestUpdate(updateResult.updates);
    } catch (updateError) {
      setUpdates([]);
      setUpdatesError(updateError.message || 'The updates response was unexpected.');
    }
  };

  const homeSeo = STATIC_ROUTES_BY_PATH['/'];
  useEffect(() => { load(); }, []);

  const usableLive = useMemo(
    () => liveProducts.filter((item) => Boolean(item?.img)),
    [liveProducts],
  );

  const arrivalSlugs = useMemo(
    () => new Set((arrivals || []).map((item) => item.slug)),
    [arrivals],
  );

  const pickDistinct = useCallback((list, offset, count) => {
    const withoutArrivals = list.filter((item) => !arrivalSlugs.has(item.slug));
    const pool = withoutArrivals.length >= count ? withoutArrivals : list;
    if (pool.length <= count) return pool;
    const start = offset % pool.length;
    const rotated = [...pool.slice(start), ...pool.slice(0, start)];
    return rotated.slice(0, count);
  }, [arrivalSlugs]);

  const clothingTileItems = useMemo(() => {
    const clothing = usableLive.filter((item) => String(item.category || '').toLowerCase() === 'clothing');
    return pickDistinct(clothing, 0, 8);
  }, [usableLive, pickDistinct]);

  const shoeTileItems = useMemo(() => {
    const shoes = usableLive.filter((item) => String(item.category || '').toLowerCase() === 'shoes');
    return pickDistinct(shoes, 0, 8);
  }, [usableLive, pickDistinct]);

  const heroSlides = useMemo(() => {
    const usedSlugs = new Set([
      ...arrivalSlugs,
      ...clothingTileItems.map((item) => item.slug),
      ...shoeTileItems.map((item) => item.slug),
    ]);
    const remaining = usableLive.filter((item) => !usedSlugs.has(item.slug));
    const pool = remaining.length > 0 ? remaining : usableLive;
    const featuredLive = interleaveByCategory(pool, 8).map((item) => ({
      id: `live-${item.slug}`,
      img: item.img,
      alt: item.name,
      title: item.name,
      price: item.price,
      compareAt: item.compareAt,
      to: `/product/${item.slug}`,
      isLiveProduct: true,
    }));

    return featuredLive.length > 0 ? featuredLive : EDITORIAL_HERO_SLIDES;
  }, [usableLive, arrivalSlugs, clothingTileItems, shoeTileItems]);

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
        <HeroSlider slides={heroSlides} />
        <div className="grid gap-4">
          <SlidingTile
            items={clothingTileItems}
            fallbackImg="clothes.jpeg"
            fallbackLabel="Clothing"
            fallbackTo="/clothing"
            cta="Shop piece"
            badge="Clothing"
            intervalMs={4200}
          />
          <SlidingTile
            items={shoeTileItems}
            fallbackImg="shopping.jpeg"
            fallbackLabel="Footwear"
            fallbackTo="/shoes"
            cta="Shop piece"
            badge="Footwear"
            intervalMs={5200}
          />
        </div>
      </section>

      {/* Same-day try-on & pickup banner */}
      <section className="wrap pb-4">
        <div className="relative overflow-hidden border border-line bg-panel p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Same-day store pickup</p>
            <h2 className="display mt-2 text-2xl sm:text-4xl">Try it on. <span className="text-accent">Pick it up today</span></h2>
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">
              Not sure of your size? Visit any of our shops and try it on before paying. Order online and get your order the same day.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Link to="/our-stores" className="btn-cobalt">Visit our shops →</Link>
            <Link to="/clothing" className="btn-line">Order online</Link>
          </div>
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
            <SpotlightCard>
            <Link to={to} className="card-motion group block bg-panel">
              <Photo img={img} alt={t} className="aspect-[4/5]" />
              <div className="flex items-center justify-between p-4"><div><h3 className="font-display text-base font-bold uppercase tracking-wide">{t}</h3><p className="mt-1 text-[11px] text-muted">{s}</p></div><span className="text-lg transition group-hover:translate-x-1" aria-hidden>↗</span></div>
            </Link>
            </SpotlightCard>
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
            {arrivals.map((a, index) => (
              <ScrollReveal key={a.slug} delay={index * 80}>
              <SpotlightCard>
              <article className="card-motion relative bg-panel">
                <Link to={`/product/${a.slug}`} className="block">
                  <Photo img={a.img} alt={a.name} className="aspect-[4/5]" light />
                  <div className="p-4">
                    <p className="label !text-[9px]">{a.kicker}</p>
                    <h3 className="mt-2 min-h-[2.5rem] font-display text-sm font-medium uppercase leading-tight sm:text-base">{a.name}</h3>
                    <p className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                      <span className="flex items-baseline gap-2">
                        <b>{naira(a.price)}</b>
                        {a.compareAt && <s className="text-xs text-muted">{naira(a.compareAt)}</s>}
                      </span>
                      {a.meta ? <span className="label line-clamp-1 !text-[9px]">{a.meta}</span> : <span className="label !text-[9px]">{a.category}</span>}
                    </p>
                  </div>
                </Link>
                {a.badge && <span className={`absolute left-2 top-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest ${TONES[a.badge.tone]}`}>{a.badge.text}</span>}
                <button onClick={() => wl.toggle(a.slug)} aria-pressed={wl.has(a.slug)} aria-label={`Save ${a.name} to wishlist`} className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/80 ${wl.has(a.slug) ? 'text-accent' : ''}`}><Heart filled={wl.has(a.slug)} /></button>
              </article>
              </SpotlightCard>
              </ScrollReveal>
            ))}
          </div>
        )}
        <div className="py-10 text-center"><Link to="/clothing" className="btn-line">View all new arrivals →</Link></div>
      </section>

      {/* Manifesto */}
      <section className="wrap grid items-stretch gap-8 py-14 lg:grid-cols-[1fr_1.1fr]">
        <Photo img="clothes.jpeg" alt="Ranktel campaign" className="min-h-[420px]" />
        <div className="flex flex-col justify-center">
          <p className="eyebrow flex items-center gap-2"><i className="inline-block h-px w-6 bg-accent" />Manifesto 2026</p>
          <h2 className="display mt-4 text-3xl sm:text-5xl">“Sourced across markets.<br /><span className="text-accent">Curated for everyone.</span>”</h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">Ranktel brings together products sourced from multiple markets, including China, with a focus on versatile unisex style for everyday wear.</p>
          <div className="mt-7 flex gap-4 bg-panel p-4">
            <Photo img="clothes.jpeg" alt="Ranktel Collection unisex streetwear editorial" className="h-28 w-24 shrink-0" />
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

function HeroSlider({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const count = slides.length;
  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count <= 1 || paused || prefersReducedMotion()) return undefined;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((cur) => (cur + 1) % count);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const go = (next) => setIndex((next + count) % count);

  const onTouchStart = (event) => {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  };
  const onTouchEnd = (event) => {
    if (touchStartX.current === null || count <= 1) return;
    const endX = event.changedTouches?.[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) go(safeIndex + (delta < 0 ? 1 : -1));
  };

  const activeSlide = slides[safeIndex];

  return (
    <div
      className="reveal-left relative min-h-[360px] overflow-hidden bg-neutral-950 sm:min-h-[430px] lg:min-h-[520px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Ranktel collection"
    >
      {/* Sliding background images */}
      <div
        className="absolute inset-0 flex h-full w-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className="relative h-full w-full shrink-0"
            aria-hidden={i !== safeIndex}
          >
            <Photo
              img={slide.img}
              alt={slide.alt}
              priority
              light={slide.isLiveProduct}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />

      {/* Persistent hero write-up */}
      <div className="relative z-10 flex h-full min-h-[360px] flex-col justify-end p-5 pb-14 sm:min-h-[430px] sm:p-8 sm:pb-14 lg:min-h-[520px] lg:p-10 lg:pb-16">
        <p className="label fade-in stagger-1 shiny-text">Global sourcing • Unisex style</p>
        <h1 className="display reveal-up stagger-2 mt-3 text-5xl sm:text-7xl">Wear<br />it<br /><span className="text-accent">your<br />way</span></h1>
        <div className="reveal-up stagger-3 mt-6 flex flex-wrap gap-3">
          <Link to="/clothing" className="btn-cobalt">Shop new arrivals →</Link>
          <Link to="/sale" className="btn-line">Explore archive</Link>
        </div>
      </div>

      {/* Live product price badge for the active slide */}
      {activeSlide?.isLiveProduct && (
        <Link
          to={activeSlide.to}
          className="absolute right-4 top-4 z-10 flex max-w-[65%] items-center gap-2 border border-white/15 bg-ink/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur hover:border-accent"
        >
          <span className="truncate text-white">{activeSlide.title}</span>
          {typeof activeSlide.price === 'number' && <span className="shrink-0 text-accent">{naira(activeSlide.price)}</span>}
        </Link>
      )}

      {count > 1 && (
        <>
          <div className="absolute bottom-4 left-5 z-10 flex items-center gap-2 sm:left-8 lg:left-10" role="tablist" aria-label="Hero slides">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={i === safeIndex}
                aria-label={`Show slide ${i + 1} of ${count}`}
                onClick={() => go(i)}
                className={`h-2 !rounded-full !border-0 !p-0 !shadow-none transition-all ${i === safeIndex ? 'w-7 !bg-accent' : 'w-2 !bg-white/45 hover:!bg-white/80'}`}
              />
            ))}
          </div>
          <div className="absolute bottom-3 right-4 z-10 flex items-center gap-2 sm:right-6">
            <button type="button" onClick={() => go(safeIndex - 1)} aria-label="Previous slide" className="grid h-9 w-9 place-items-center bg-ink/70 text-white hover:text-accent">
              <ChevronLeft />
            </button>
            <button type="button" onClick={() => go(safeIndex + 1)} aria-label="Next slide" className="grid h-9 w-9 place-items-center bg-ink/70 text-white hover:text-accent">
              <ChevronRight />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function SlidingTile({ items, fallbackImg, fallbackLabel, fallbackTo, cta, badge, intervalMs = 4500 }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;
  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count <= 1 || paused || prefersReducedMotion()) return undefined;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((cur) => (cur + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, intervalMs]);

  if (count === 0) {
    return (
      <Photo img={fallbackImg} alt={fallbackLabel} className="min-h-[250px]">
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        {badge && <span className="absolute right-3 top-3 bg-cobalt px-2 py-1 text-[9px] font-bold uppercase tracking-widest">{badge}</span>}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
          <div>
            <h3 className="font-display text-base font-bold uppercase">{fallbackLabel}</h3>
            <p className="mt-1 text-xs text-neutral-300">Collection</p>
          </div>
          <Link to={fallbackTo} className="label !text-white underline">Browse</Link>
        </div>
      </Photo>
    );
  }

  return (
    <div
      className="relative min-h-[250px] overflow-hidden bg-neutral-950"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${badge || fallbackLabel} products`}
    >
      <div
        className="flex h-full min-h-[250px] transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${safeIndex * 100}%)` }}
      >
        {items.map((item, i) => (
          <div key={item.slug} className="relative h-full min-h-[250px] w-full shrink-0" aria-hidden={i !== safeIndex}>
            <Photo img={item.img} alt={item.name} priority light className="absolute inset-0 h-full w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 pb-7">
              <div className="min-w-0">
                <h3 className="line-clamp-1 font-display text-base font-bold uppercase">{item.name}</h3>
                <p className="mt-1 flex items-baseline gap-2 text-sm font-semibold text-accent">
                  <span>{naira(item.price)}</span>
                  {item.compareAt && <s className="text-xs font-normal text-neutral-300">{naira(item.compareAt)}</s>}
                </p>
              </div>
              <Link to={`/product/${item.slug}`} tabIndex={i === safeIndex ? 0 : -1} className="label shrink-0 !text-white underline">{cta}</Link>
            </div>
          </div>
        ))}
      </div>
      {badge && <span className="pointer-events-none absolute right-3 top-3 z-10 bg-cobalt px-2 py-1 text-[9px] font-bold uppercase tracking-widest">{badge}</span>}
      {count > 1 && (
        <div className="absolute bottom-2.5 left-5 z-10 flex items-center gap-1.5">
          {items.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              aria-label={`Show ${item.name}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 !rounded-full !border-0 !p-0 !shadow-none transition-all ${i === safeIndex ? 'w-5 !bg-accent' : 'w-1.5 !bg-white/45 hover:!bg-white/80'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
