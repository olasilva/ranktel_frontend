export const SITE_URL = 'https://www.ranktel.store';
export const SITE_NAME = 'Ranktel Collection';
export const BRAND_SHORT = 'Ranktel';
export const LEGAL_NAME = 'Ranktel Global Resources Limited';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/og-ranktel.png`;
export const LOGO_URL = `${SITE_URL}/images/logo.png`;

export const SOCIAL_URLS = [
  'https://instagram.com/ranktel',
  'https://www.tiktok.com/@ranktel4',
];

export const STORES = [
  {
    id: 'peace-plaza',
    schemaId: `${SITE_URL}/#store-peace-plaza`,
    name: 'Ranktel Collection, Peace Plaza',
    streetAddress: 'Shop B15, Peace Plaza, Loko, Orozo, Karishi',
    addressLocality: 'Abuja',
    addressRegion: 'FCT',
    addressCountry: 'NG',
    telephone: '+2349035831193',
    displayPhone: '0903 583 1193',
    whatsappUrl: 'https://wa.me/2349035831193',
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Shop B15 Peace Plaza Loko Orozo Karishi Abuja')}`,
    openingHours: 'Mo-Sa 09:00-19:00',
    openingHoursText: 'Monday to Saturday, 9:00 AM to 7:00 PM',
  },
  {
    id: 'muneerat-plaza',
    schemaId: `${SITE_URL}/#store-muneerat-plaza`,
    name: 'Ranktel Collection, Muneerat Plaza',
    streetAddress: 'Shop 12, Muneerat Plaza, Kurudu Phase 5, Nyanya-Karshi Road',
    addressLocality: 'Abuja',
    addressRegion: 'FCT',
    addressCountry: 'NG',
    telephone: '+2348104396039',
    displayPhone: '0810 439 6039',
    whatsappUrl: 'https://wa.me/2348104396039',
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Shop 12 Muneerat Plaza Kurudu Phase 5 Abuja')}`,
    openingHours: 'Mo-Sa 09:00-19:00',
    openingHoursText: 'Monday to Saturday, 9:00 AM to 7:00 PM',
  },
];

export const FAQ_SECTIONS = [
  {
    id: 'orders-and-payment',
    heading: 'Orders and payment',
    items: [
      [
        'How do I place an order?',
        'Choose your item, select your size and colour, add it to your cart and go to checkout. Enter your delivery details and pay. You will receive a confirmation by email or message.',
      ],
      [
        'What payment methods do you accept?',
        'Debit and credit cards, bank transfer and other options are shown at checkout. Online payments are processed securely.',
      ],
      [
        'Can I change or cancel my order?',
        'Yes, as long as it has not been shipped. Contact us as soon as possible on 0903 583 1193 or WhatsApp with your order number.',
      ],
      [
        'Do you offer discounts?',
        'Yes. Subscribe to our newsletter and follow us on Instagram and TikTok for promotions and new arrivals.',
      ],
    ],
  },
  {
    id: 'shipping-and-delivery',
    heading: 'Shipping and delivery',
    items: [
      [
        'Where do you deliver?',
        'We deliver within Abuja and to other states across Nigeria.',
      ],
      [
        'How long does delivery take?',
        'Within Abuja, delivery usually takes 1 to 3 working days. To other states, it usually takes 3 to 7 working days.',
      ],
      [
        'How much does delivery cost?',
        'Delivery fees depend on your location and are shown at checkout before you pay.',
      ],
      [
        'How do I track my order?',
        'Use the Track Order page and enter your order number, or message us on WhatsApp.',
      ],
      [
        'Can I pick up my order from a shop?',
        'Yes. Choose store pickup at checkout or tell us which shop is closest to you.',
      ],
    ],
  },
  {
    id: 'returns-and-refunds',
    heading: 'Returns and refunds',
    items: [
      [
        'Can I return or exchange an item?',
        'Unworn items with their tags can be returned or exchanged within 7 days of delivery. See the Returns & Exchanges page for full details.',
      ],
      [
        'How do I get a refund?',
        'Contact us within the return window with your order number. Once we receive and inspect the item, we will process your refund under the Refund Policy.',
      ],
      [
        'What if I receive a damaged or wrong item?',
        'Contact us within 48 hours of delivery with photos. We will replace the item or refund you at no extra cost.',
      ],
    ],
  },
  {
    id: 'products-and-sizing',
    heading: 'Products and sizing',
    items: [
      [
        'How do I know my size?',
        'Visit our Size Guide for measurements. If you are between sizes, message us and we will help.',
      ],
      [
        'Are the product photos accurate?',
        'We do our best to show true colours and details. Colours may look slightly different depending on your screen.',
      ],
      [
        'Are items restocked when sold out?',
        'Some items are restocked. Message us or subscribe to our newsletter to be notified.',
      ],
    ],
  },
  {
    id: 'our-shops',
    heading: 'Our shops',
    items: [
      [
        'Do you have physical shops?',
        'Yes. We have two shops: Peace Plaza in Orozo and Muneerat Plaza in Kurudu, Abuja.',
      ],
      [
        'Do you sell in bulk or wholesale?',
        'Yes. Contact us on WhatsApp with the items and quantities you need.',
      ],
    ],
  },
];

export function canonicalUrl(path = '/') {
  const clean = String(path || '/').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return `${SITE_URL}/`;
  const normalized = clean.startsWith('/') ? clean : `/${clean}`;
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`;
}

export function resolveImageUrl(img) {
  if (!img || typeof img !== 'string') return DEFAULT_OG_IMAGE;
  const trimmed = img.trim();
  if (!trimmed || /^data:/i.test(trimmed)) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${SITE_URL}${trimmed}`;
  return `${SITE_URL}/images/${trimmed}`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildOrganizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: BRAND_SHORT,
    legalName: LEGAL_NAME,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: LOGO_URL,
      width: 1080,
      height: 1080,
    },
    image: DEFAULT_OG_IMAGE,
    description:
      'Ranktel Collection (operated by Ranktel Global Resources Limited) is a unisex streetwear and contemporary fashion retailer in Abuja, Nigeria, offering globally sourced clothing, sneakers, footwear, bags, and accessories with in-store pickup in Abuja and nationwide delivery across Nigeria.',
    sameAs: SOCIAL_URLS,
    contactPoint: STORES.map((store) => ({
      '@type': 'ContactPoint',
      telephone: store.telephone,
      contactType: 'customer service',
      areaServed: 'NG',
      availableLanguage: ['en'],
    })),
  };
}

export function buildWebSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: BRAND_SHORT,
    url: `${SITE_URL}/`,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'en-NG',
  };
}

export function buildStoreSchemas() {
  return STORES.map((store) => ({
    '@type': 'ClothingStore',
    '@id': store.schemaId,
    name: store.name,
    url: canonicalUrl('/our-stores'),
    image: DEFAULT_OG_IMAGE,
    logo: LOGO_URL,
    telephone: store.telephone,
    priceRange: '₦₦',
    currenciesAccepted: 'NGN',
    paymentAccepted: 'Paystack, Debit Card, Credit Card, Bank Transfer, Cash, Pay at Store',
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.streetAddress,
      addressLocality: store.addressLocality,
      addressRegion: store.addressRegion,
      addressCountry: store.addressCountry,
    },
    areaServed: {
      '@type': 'Country',
      name: 'Nigeria',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '19:00',
      },
    ],
    hasMap: store.mapUrl,
    parentOrganization: { '@id': `${SITE_URL}/#organization` },
    sameAs: SOCIAL_URLS,
  }));
}

export function buildBreadcrumbSchema(crumbs) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: canonicalUrl(crumb.path),
    })),
  };
}

export function buildReturnPolicySchema() {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'NG',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 7,
    returnMethod: [
      'https://schema.org/ReturnInStore',
      'https://schema.org/ReturnByMail',
    ],
    returnFees: 'https://schema.org/ReturnShippingFees',
    url: canonicalUrl('/returns-exchanges'),
  };
}

export function buildCollectionSchema({ path, title, description, crumbs, items = [] }) {
  const schemas = [
    {
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonicalUrl(path),
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
    },
    buildBreadcrumbSchema(crumbs),
  ];

  if (Array.isArray(items) && items.length > 0) {
    schemas.push({
      '@type': 'ItemList',
      itemListElement: items
        .filter((item) => item && item.slug && item.name)
        .slice(0, 24)
        .map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: canonicalUrl(`/product/${item.slug}`),
          name: item.name,
        })),
    });
  }

  return schemas;
}

export function buildProductSchema(product, reviews = []) {
  if (!product || !product.slug) return [];
  const productUrl = canonicalUrl(`/product/${product.slug}`);
  const images = (Array.isArray(product.images) && product.images.length
    ? product.images
    : product.img
      ? [product.img]
      : []
  ).map(resolveImageUrl);

  const hasStock = Array.isArray(product.sizes)
    ? product.sizes.some((s) => Number(s?.stock) > 0)
    : product.stockState !== 'out';

  const categoryLabel = product.category || product.eyebrow || 'Unisex Streetwear';
  const description =
    product.blurb ||
    product.story?.body ||
    product.spec ||
    `${product.name} — unisex streetwear curated by Ranktel Collection in Abuja, Nigeria.`;

  const productEntity = {
    '@type': 'Product',
    name: product.name,
    description,
    sku: product.slug,
    url: productUrl,
    image: images.length ? images : [DEFAULT_OG_IMAGE],
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
    category: categoryLabel,
    ...(Array.isArray(product.colors) && product.colors.length
      ? { color: product.colors.map((c) => c.label || c.name).filter(Boolean) }
      : {}),
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'NGN',
      price: Number(product.price) || 0,
      availability: hasStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${SITE_URL}/#organization` },
      hasMerchantReturnPolicy: buildReturnPolicySchema(),
    },
  };

  if (product.rating && Number(product.reviewCount) > 0) {
    productEntity.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.rating),
      reviewCount: Number(product.reviewCount),
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (Array.isArray(reviews) && reviews.length > 0) {
    productEntity.review = reviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: r.name || 'Verified Ranktel Customer',
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: Number(r.rating) || 5,
        bestRating: 5,
        worstRating: 1,
      },
      ...(r.title ? { name: r.title } : {}),
      ...(r.body ? { reviewBody: r.body } : {}),
      ...(r.createdAt ? { datePublished: String(r.createdAt).slice(0, 10) } : {}),
    }));
  }

  return [
    productEntity,
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      ...(product.category
        ? [{ name: product.category, path: `/${String(product.category).toLowerCase()}` }]
        : []),
      { name: product.name, path: `/product/${product.slug}` },
    ]),
  ];
}

export function buildFaqSchema() {
  const mainEntity = FAQ_SECTIONS.flatMap((section) =>
    section.items.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    }))
  );

  return [
    {
      '@type': 'FAQPage',
      name: 'Frequently Asked Questions | Ranktel Collection',
      url: canonicalUrl('/faq'),
      mainEntity,
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'FAQs', path: '/faq' },
    ]),
  ];
}

export function buildContactSchema() {
  return [
    {
      '@type': 'ContactPage',
      name: 'Contact Ranktel Collection',
      description:
        'Reach Ranktel Collection customer support via WhatsApp, phone, Instagram, or visit our Peace Plaza and Muneerat Plaza stores in Abuja, Nigeria.',
      url: canonicalUrl('/contact-us'),
      mainEntity: { '@id': `${SITE_URL}/#organization` },
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Contact Us', path: '/contact-us' },
    ]),
    buildOrganizationSchema(),
  ];
}

export function buildPolicySchema({ path, title, description, crumbLabel, includeReturnPolicy = false }) {
  const schemas = [
    {
      '@type': 'WebPage',
      name: title,
      description,
      url: canonicalUrl(path),
      isPartOf: { '@id': `${SITE_URL}/#website` },
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: crumbLabel, path },
    ]),
  ];

  if (includeReturnPolicy) {
    schemas.push(buildReturnPolicySchema());
  }

  return schemas;
}

const FALLBACK_NAV = [
  ['Home', '/'],
  ['New Arrivals', '/new-arrivals'],
  ['Clothing', '/clothing'],
  ['Shoes', '/shoes'],
  ['Bags', '/bags'],
  ['Accessories', '/accessories'],
  ['Sale', '/sale'],
  ['Our Stores', '/our-stores'],
  ['FAQs', '/faq'],
  ['Contact Us', '/contact-us'],
];

function wrapFallbackShell(innerHtml) {
  const navLinks = FALLBACK_NAV.map(
    ([label, href]) => `<a href="${href}" style="color:#d4d4d8;text-decoration:none;margin-right:16px;">${escapeHtml(label)}</a>`
  ).join('');

  return `<div style="min-height:100vh;background:#0c0c0f;color:#f5f5f5;font-family:'Space Grotesk',system-ui,sans-serif;padding:24px;">
  <header style="max-width:1120px;margin:0 auto 32px;padding-bottom:16px;border-bottom:1px solid #2b2b32;">
    <a href="/" style="font-weight:800;font-size:20px;color:#ffffff;text-decoration:none;letter-spacing:0.06em;">RANKTEL COLLECTION</a>
    <nav aria-label="Primary" style="margin-top:12px;font-size:13px;">${navLinks}</nav>
  </header>
  <main style="max-width:1120px;margin:0 auto;line-height:1.65;">
    ${innerHtml}
  </main>
  <footer style="max-width:1120px;margin:48px auto 0;padding-top:20px;border-top:1px solid #2b2b32;font-size:13px;color:#8d8d97;">
    <p>Ranktel Collection — Operated by Ranktel Global Resources Limited, Abuja, Nigeria.</p>
    <p>Stores: Shop B15, Peace Plaza, Loko, Orozo, Karishi, Abuja &amp; Shop 12, Muneerat Plaza, Kurudu Phase 5, Abuja. Mon–Sat 9:00 AM – 7:00 PM.</p>
    <p>
      <a href="/our-stores" style="color:#ff7a1a;margin-right:14px;">Our Stores</a>
      <a href="/faq" style="color:#ff7a1a;margin-right:14px;">FAQs</a>
      <a href="/returns-exchanges" style="color:#ff7a1a;margin-right:14px;">Returns &amp; Exchanges</a>
      <a href="/refund-policy" style="color:#ff7a1a;margin-right:14px;">Refund Policy</a>
      <a href="/privacy-policy" style="color:#ff7a1a;margin-right:14px;">Privacy Policy</a>
      <a href="/terms-of-service" style="color:#ff7a1a;">Terms of Service</a>
    </p>
  </footer>
</div>`;
}

export const STATIC_ROUTES = [
  {
    path: '/',
    title: 'Ranktel Collection | Unisex Streetwear, Footwear, Bags & Accessories in Abuja, Nigeria',
    description:
      'Shop luxury unisex streetwear, heavyweight denim, sneakers, mules, bags, and accessories at Ranktel Collection. Globally sourced fashion with Abuja store pickup in Kurudu and Orozo plus nationwide delivery across Nigeria.',
    priority: '1.0',
    changefreq: 'daily',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection — Luxury Unisex Streetwear, Footwear, Bags & Accessories in Abuja, Nigeria',
    getJsonLd: () => [
      buildOrganizationSchema(),
      buildWebSiteSchema(),
      ...buildStoreSchemas(),
    ],
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Wear It Your Way — Ranktel Collection</h1>
        <p>Ranktel Collection (operated by Ranktel Global Resources Limited) curates globally sourced luxury unisex streetwear, clothing, shoes, bags, and accessories for everyday style in Abuja and across Nigeria.</p>
        <h2>Shop Collections</h2>
        <ul>
          <li><a href="/new-arrivals" style="color:#ff7a1a;">New Arrivals</a> — Latest seasonal streetwear drops and restocked pieces.</li>
          <li><a href="/clothing" style="color:#ff7a1a;">Clothing Collection</a> — Unisex denim, jackets, cargo trousers, joggers, and heavyweight tees.</li>
          <li><a href="/shoes" style="color:#ff7a1a;">Shoes &amp; Footwear Collection</a> — Sneakers, mules, slides, combat boots, clogs, and trainers.</li>
          <li><a href="/bags" style="color:#ff7a1a;">Bags &amp; Carry Collection</a> — Cross-body bags and travel carry rigs.</li>
          <li><a href="/accessories" style="color:#ff7a1a;">Accessories Collection</a> — Belts, hardware, and headwear.</li>
          <li><a href="/sale" style="color:#ff7a1a;">Sale &amp; Archive</a> — Selected archive pieces at special pricing.</li>
        </ul>
        <h2>Abuja Flagship Stores &amp; Nigeria Delivery</h2>
        <p>Try on pieces in person, enjoy same-day store pickup, or pay at store in Abuja. Nationwide delivery takes 1–3 working days within Abuja and 3–7 working days to other Nigerian states.</p>
        <ul>
          <li><strong>Ranktel Collection, Peace Plaza:</strong> Shop B15, Peace Plaza, Loko, Orozo, Karishi, Abuja — 0903 583 1193</li>
          <li><strong>Ranktel Collection, Muneerat Plaza:</strong> Shop 12, Muneerat Plaza, Kurudu Phase 5 (Nyanya-Karshi Road), Abuja — 0810 439 6039</li>
        </ul>
      `),
  },
  {
    path: '/new-arrivals',
    title: 'New Arrivals | Latest Unisex Streetwear Drops — Ranktel Collection',
    description:
      'Discover the latest unisex streetwear, denim, footwear, bags, and accessories drops at Ranktel Collection. Shop online with Abuja pickup or nationwide delivery in Nigeria.',
    priority: '0.9',
    changefreq: 'daily',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection New Arrivals',
    getJsonLd: (items = []) =>
      buildCollectionSchema({
        path: '/new-arrivals',
        title: 'New Arrivals — Ranktel Collection',
        description:
          'Discover the latest unisex streetwear, denim, footwear, bags, and accessories drops at Ranktel Collection.',
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'New Arrivals', path: '/new-arrivals' },
        ],
        items,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>New Arrivals — Ranktel Collection</h1>
        <p>Explore the latest seasonal capsule drops and newly sourced unisex streetwear pieces at Ranktel Collection in Abuja, Nigeria.</p>
        <p>Browse <a href="/clothing" style="color:#ff7a1a;">Clothing</a>, <a href="/shoes" style="color:#ff7a1a;">Shoes</a>, <a href="/bags" style="color:#ff7a1a;">Bags</a>, and <a href="/accessories" style="color:#ff7a1a;">Accessories</a>, or visit our <a href="/our-stores" style="color:#ff7a1a;">Abuja stores</a>.</p>
      `),
  },
  {
    path: '/clothing',
    title: 'Unisex Streetwear & Clothing Collection | Ranktel Collection Abuja',
    description:
      'Shop unisex denim, jackets, cargo trousers, joggers, shirts, and heavyweight tees at Ranktel Collection. Globally sourced streetwear with Abuja pickup and Nigeria-wide delivery.',
    priority: '0.9',
    changefreq: 'daily',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Unisex Clothing & Streetwear',
    getJsonLd: (items = []) =>
      buildCollectionSchema({
        path: '/clothing',
        title: 'Clothing Collection — Ranktel Collection',
        description:
          'Shop unisex denim, outerwear, cargo trousers, joggers, shirts, and heavyweight tees at Ranktel Collection.',
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Clothing', path: '/clothing' },
        ],
        items,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Clothing Collection — Ranktel Collection</h1>
        <p>Explore unisex streetwear clothing curated by Ranktel Collection: baggy jeans, selvedge denim, flight jackets, cargo trousers, heavyweight fleece joggers, and boxy tees.</p>
        <p>Available for delivery across Nigeria and in-store try-on or same-day pickup at Peace Plaza (Orozo/Karishi) and Muneerat Plaza (Kurudu) in Abuja.</p>
      `),
  },
  {
    path: '/shoes',
    title: 'Shoes, Sneakers, Mules & Slides | Ranktel Collection Abuja',
    description:
      'Shop chunky sneakers, combat boots, mules, clogs, trainers, and molded slides at Ranktel Collection. Unisex footwear in Abuja with nationwide delivery across Nigeria.',
    priority: '0.9',
    changefreq: 'daily',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Shoes & Footwear',
    getJsonLd: (items = []) =>
      buildCollectionSchema({
        path: '/shoes',
        title: 'Shoes & Footwear Collection — Ranktel Collection',
        description:
          'Shop unisex sneakers, boots, mules, clogs, trainers, and slides at Ranktel Collection in Abuja, Nigeria.',
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Shoes', path: '/shoes' },
        ],
        items,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Shoes &amp; Footwear Collection — Ranktel Collection</h1>
        <p>Discover globally sourced unisex footwear at Ranktel Collection, including chunky sneakers, high-top trainers, combat boots, mules, recovery clogs, and molded slides.</p>
        <p>Try on sizes in person at our <a href="/our-stores" style="color:#ff7a1a;">Abuja stores</a> or order online for delivery across Nigeria.</p>
      `),
  },
  {
    path: '/bags',
    title: 'Bags, Cross-Body & Travel Carry | Ranktel Collection Abuja',
    description:
      'Shop travel bags, cross-body rigs, and everyday carry pieces at Ranktel Collection in Abuja, Nigeria. Nationwide delivery and Kurudu & Orozo store pickup available.',
    priority: '0.9',
    changefreq: 'daily',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Bags & Carry',
    getJsonLd: (items = []) =>
      buildCollectionSchema({
        path: '/bags',
        title: 'Bags & Carry Collection — Ranktel Collection',
        description:
          'Shop travel bags, cross-body bags, and everyday carry rigs at Ranktel Collection.',
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Bags', path: '/bags' },
        ],
        items,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Bags &amp; Carry Collection — Ranktel Collection</h1>
        <p>Shop unisex cross-body bags and travel carry rigs curated by Ranktel Collection in Abuja, with delivery across Nigeria.</p>
      `),
  },
  {
    path: '/accessories',
    title: 'Streetwear Accessories, Belts & Caps | Ranktel Collection Abuja',
    description:
      'Complete your outfit with leather belts, hardware, and headwear accessories from Ranktel Collection in Abuja, Nigeria.',
    priority: '0.9',
    changefreq: 'daily',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Streetwear Accessories',
    getJsonLd: (items = []) =>
      buildCollectionSchema({
        path: '/accessories',
        title: 'Accessories Collection — Ranktel Collection',
        description:
          'Shop belts, hardware, caps, and streetwear accessories at Ranktel Collection.',
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Accessories', path: '/accessories' },
        ],
        items,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Accessories Collection — Ranktel Collection</h1>
        <p>Explore leather belts, streetwear hardware, and caps at Ranktel Collection in Abuja, Nigeria.</p>
      `),
  },
  {
    path: '/sale',
    title: 'Sale & Archive Streetwear Deals | Ranktel Collection',
    description:
      'Shop discounted unisex streetwear, footwear, bags, and archive pieces from Ranktel Collection while stock lasts.',
    priority: '0.8',
    changefreq: 'daily',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Sale & Archive Pieces',
    getJsonLd: (items = []) =>
      buildCollectionSchema({
        path: '/sale',
        title: 'Sale — Ranktel Collection',
        description:
          'Shop discounted unisex streetwear, footwear, bags, and archive pieces at Ranktel Collection.',
        crumbs: [
          { name: 'Home', path: '/' },
          { name: 'Sale', path: '/sale' },
        ],
        items,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Sale &amp; Archive — Ranktel Collection</h1>
        <p>Shop selected unisex streetwear, footwear, and accessory archive pieces at special sale prices with Abuja pickup and nationwide delivery in Nigeria.</p>
      `),
  },
  {
    path: '/our-stores',
    title: 'Our Stores in Abuja | Peace Plaza & Kurudu — Ranktel Collection',
    description:
      'Visit Ranktel Collection in Abuja at Peace Plaza (Orozo/Karishi) or Muneerat Plaza (Kurudu Phase 5). Open Mon–Sat 9 AM–7 PM for try-ons, same-day pickup, and exchanges.',
    priority: '0.9',
    changefreq: 'monthly',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Physical Stores in Abuja',
    getJsonLd: () => [
      ...buildStoreSchemas(),
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Our Stores', path: '/our-stores' },
      ]),
    ],
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Visit Ranktel Collection in Abuja</h1>
        <p>Try on pieces, check fabric and fit, pick up online orders the same day, or make in-store exchanges at either of our two Abuja locations.</p>
        <h2>Store Locations</h2>
        <ul>
          ${STORES.map(
            (s) =>
              `<li><strong>${escapeHtml(s.name)}</strong><br />${escapeHtml(s.streetAddress)}, ${escapeHtml(s.addressLocality)}, ${escapeHtml(s.addressRegion)}, Nigeria<br />Phone / WhatsApp: ${escapeHtml(s.displayPhone)} | Hours: ${escapeHtml(s.openingHoursText)}</li>`
          ).join('')}
        </ul>
      `),
  },
  {
    path: '/contact-us',
    title: 'Contact Ranktel Collection | WhatsApp, Phone & Abuja Stores',
    description:
      'Contact Ranktel Collection for order enquiries, sizing help, delivery, returns, or wholesale via WhatsApp (0903 583 1193 / 0810 439 6039), Instagram @ranktel, or TikTok @ranktel4.',
    priority: '0.8',
    changefreq: 'monthly',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Contact Ranktel Collection Customer Support',
    getJsonLd: () => buildContactSchema(),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Contact Ranktel Collection</h1>
        <p>Have a question about an order, sizing, delivery, returns, or bulk/wholesale orders? Reach our Abuja team Monday to Saturday, 9:00 AM to 7:00 PM.</p>
        <ul>
          <li>Call / WhatsApp (Peace Plaza, Orozo/Karishi): +234 903 583 1193</li>
          <li>Call / WhatsApp (Muneerat Plaza, Kurudu Phase 5): +234 810 439 6039</li>
          <li>Instagram: @ranktel | TikTok: @ranktel4</li>
        </ul>
      `),
  },
  {
    path: '/faq',
    title: 'Frequently Asked Questions | Orders, Delivery & Returns — Ranktel Collection',
    description:
      'Answers to common questions about placing orders, Paystack & pay-at-store payment, Abuja & Nigeria-wide delivery times, 7-day returns, sizing, wholesale, and Ranktel Abuja stores.',
    priority: '0.8',
    changefreq: 'monthly',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Frequently Asked Questions',
    getJsonLd: () => buildFaqSchema(),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Frequently Asked Questions — Ranktel Collection</h1>
        ${FAQ_SECTIONS.map(
          (sec) => `
            <h2>${escapeHtml(sec.heading)}</h2>
            <dl>
              ${sec.items
                .map(([q, a]) => `<dt><strong>${escapeHtml(q)}</strong></dt><dd>${escapeHtml(a)}</dd>`)
                .join('')}
            </dl>
          `
        ).join('')}
      `),
  },
  {
    path: '/returns-exchanges',
    title: 'Returns & Exchanges Policy (7-Day Window) | Ranktel Collection',
    description:
      'Return or exchange eligible unworn Ranktel Collection items with tags attached within 7 days of delivery at our Abuja stores or via WhatsApp support.',
    priority: '0.6',
    changefreq: 'yearly',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Returns & Exchanges Policy',
    getJsonLd: () =>
      buildPolicySchema({
        path: '/returns-exchanges',
        title: 'Returns & Exchanges — Ranktel Collection',
        description:
          '7-day return and exchange policy for eligible unworn items at Ranktel Collection.',
        crumbLabel: 'Returns & Exchanges',
        includeReturnPolicy: true,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Returns &amp; Exchanges — Ranktel Collection</h1>
        <p>You have 7 days from delivery to return or exchange eligible items that are unworn, unwashed, in original condition, and have all tags attached with proof of purchase.</p>
        <p>Message WhatsApp 0903 583 1193 with your order number or visit Peace Plaza (Orozo/Karishi) or Muneerat Plaza (Kurudu Phase 5) in Abuja for free in-store exchanges.</p>
      `),
  },
  {
    path: '/refund-policy',
    title: 'Refund Policy | Ranktel Collection (Ranktel Global Resources Limited)',
    description:
      'Learn when and how to request a refund from Ranktel Collection for damaged, defective, wrong, unfulfilled, or eligible returned items within 7 days.',
    priority: '0.6',
    changefreq: 'yearly',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Refund Policy',
    getJsonLd: () =>
      buildPolicySchema({
        path: '/refund-policy',
        title: 'Refund Policy — Ranktel Collection',
        description:
          'Refund eligibility, 7-day return conditions, and 5–10 working day processing timelines at Ranktel Collection.',
        crumbLabel: 'Refund Policy',
        includeReturnPolicy: true,
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Refund Policy — Ranktel Collection</h1>
        <p>Operated by Ranktel Global Resources Limited. Approved refunds for eligible 7-day returns, out-of-stock orders, or damaged/wrong items reported within 48 hours are processed within 5 to 10 working days.</p>
      `),
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | Ranktel Collection',
    description:
      'Read how Ranktel Collection (Ranktel Global Resources Limited) collects, uses, and protects customer contact, delivery, and order information.',
    priority: '0.5',
    changefreq: 'yearly',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Privacy Policy',
    getJsonLd: () =>
      buildPolicySchema({
        path: '/privacy-policy',
        title: 'Privacy Policy — Ranktel Collection',
        description:
          'How Ranktel Collection handles customer contact, delivery, payment, and order data.',
        crumbLabel: 'Privacy Policy',
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Privacy Policy — Ranktel Collection</h1>
        <p>Ranktel Collection, operated by Ranktel Global Resources Limited, uses customer contact, delivery, and account details solely to process orders, arrange delivery or Abuja store pickup, and provide support.</p>
      `),
  },
  {
    path: '/terms-of-service',
    title: 'Terms of Service | Ranktel Collection',
    description:
      'Terms governing use of ranktel.store and purchases from Ranktel Collection (Ranktel Global Resources Limited), including NGN pricing, Paystack, pickup, and returns.',
    priority: '0.5',
    changefreq: 'yearly',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Ranktel Collection Terms of Service',
    getJsonLd: () =>
      buildPolicySchema({
        path: '/terms-of-service',
        title: 'Terms of Service — Ranktel Collection',
        description:
          'Terms governing purchases, pricing in NGN, payment, delivery, and pickup at Ranktel Collection.',
        crumbLabel: 'Terms of Service',
      }),
    renderFallbackHtml: () =>
      wrapFallbackShell(`
        <h1>Terms of Service — Ranktel Collection</h1>
        <p>These terms govern use of Ranktel Collection (ranktel.store) and purchases made from Ranktel Global Resources Limited in Nigerian naira (NGN), via Paystack or pay-at-store pickup in Abuja.</p>
      `),
  },
];

export const STATIC_ROUTES_BY_PATH = Object.fromEntries(
  STATIC_ROUTES.map((route) => [route.path, route])
);
