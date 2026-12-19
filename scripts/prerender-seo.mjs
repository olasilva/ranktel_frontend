import fs from 'node:fs/promises';
import path from 'node:path';
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  STATIC_ROUTES,
  buildProductSchema,
  canonicalUrl,
  escapeHtml,
  resolveImageUrl,
} from '../src/seo/siteConfig.js';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const API_BASE = (process.env.SEO_API_URL || 'https://ranktel-backend.onrender.com').replace(/\/+$/, '');
const HEAD_RE = /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/;
const BODY_MARKER = '<!-- SEO_BODY_FALLBACK -->';

function buildHeadBlock({
  title,
  description,
  path: routePath,
  image = DEFAULT_OG_IMAGE,
  imageAlt = SITE_NAME,
  ogType = 'website',
  jsonLd = [],
}) {
  const fullTitle = title || SITE_NAME;
  const url = canonicalUrl(routePath);
  const resolvedImage = resolveImageUrl(image);
  const graph = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : jsonLd ? [jsonLd] : [];
  const jsonLdScript = graph.length
    ? `\n    <script type="application/ld+json" data-ranktel-seo="true">${JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      }).replace(/</g, '\\u003c')}</script>`
    : '';

  return `<!-- SEO_HEAD_START -->
    <title>${escapeHtml(fullTitle)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="${escapeHtml(url)}" />
    <meta property="og:type" content="${escapeHtml(ogType)}" />
    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
    <meta property="og:locale" content="en_NG" />
    <meta property="og:title" content="${escapeHtml(fullTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(url)}" />
    <meta property="og:image" content="${escapeHtml(resolvedImage)}" />
    <meta property="og:image:alt" content="${escapeHtml(imageAlt || fullTitle)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(fullTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(resolvedImage)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(imageAlt || fullTitle)}" />${jsonLdScript}
    <!-- SEO_HEAD_END -->`;
}

function renderPageHtml(template, page) {
  if (!HEAD_RE.test(template)) {
    throw new Error('Could not find <!-- SEO_HEAD_START -->...<!-- SEO_HEAD_END --> markers in dist/index.html.');
  }
  if (!template.includes(BODY_MARKER)) {
    throw new Error('Could not find <!-- SEO_BODY_FALLBACK --> marker in dist/index.html.');
  }
  const head = buildHeadBlock(page);
  // Wrap fallback HTML in <noscript> so JS-enabled browsers never flash it before React mounts.
  const fallbackMarkup = page.bodyHtml ? `<noscript>${page.bodyHtml}</noscript>` : '';
  return template
    .replace(HEAD_RE, () => head)
    .replace(BODY_MARKER, () => fallbackMarkup);
}

function formatNaira(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '';
  return `₦${num.toLocaleString('en-NG')}`;
}

function renderProductFallbackHtml(product) {
  const priceText = formatNaira(product.price);
  const category = product.category || 'Streetwear';
  const description =
    product.blurb ||
    product.spec ||
    `${product.name} — unisex streetwear curated by Ranktel Collection in Abuja, Nigeria.`;

  return `<div style="min-height:100vh;background:#0c0c0f;color:#f5f5f5;font-family:'Space Grotesk',system-ui,sans-serif;padding:24px;">
  <header style="max-width:1120px;margin:0 auto 32px;padding-bottom:16px;border-bottom:1px solid #2b2b32;">
    <a href="/" style="font-weight:800;font-size:20px;color:#ffffff;text-decoration:none;letter-spacing:0.06em;">RANKTEL COLLECTION</a>
    <nav aria-label="Breadcrumb" style="margin-top:12px;font-size:13px;color:#8d8d97;">
      <a href="/" style="color:#d4d4d8;text-decoration:none;">Home</a> /
      <a href="/${escapeHtml(String(category).toLowerCase())}" style="color:#d4d4d8;text-decoration:none;">${escapeHtml(category)}</a> /
      <span style="color:#ff7a1a;">${escapeHtml(product.name)}</span>
    </nav>
  </header>
  <main style="max-width:1120px;margin:0 auto;line-height:1.65;">
    <h1>${escapeHtml(product.name)}</h1>
    ${priceText ? `<p><strong>Price:</strong> ${escapeHtml(priceText)}</p>` : ''}
    <p>${escapeHtml(description)}</p>
    <p>Available from Ranktel Collection with same-day Abuja pickup (Peace Plaza, Orozo/Karishi &amp; Muneerat Plaza, Kurudu Phase 5) and nationwide delivery across Nigeria.</p>
  </main>
</div>`;
}

async function fetchCatalogProducts() {
  if (process.env.SKIP_REMOTE_SEO_FETCH === '1') {
    console.log('[seo] Skipping remote catalog fetch (SKIP_REMOTE_SEO_FETCH=1).');
    return [];
  }

  const products = [];
  const seen = new Set();
  const maxPages = 5;

  const timeoutMs = process.env.VERCEL === '1' ? 20000 : 5000;

  for (let page = 1; page <= maxPages; page += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(`${API_BASE}/api/catalog?page=${page}&limit=100`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timer);
      if (!res.ok) {
        console.warn(`[seo] Catalog API returned HTTP ${res.status} on page ${page}; continuing with static routes.`);
        break;
      }
      const data = await res.json();
      const items = Array.isArray(data?.items) ? data.items : [];
      for (const item of items) {
        if (item?.slug && item?.name && !seen.has(item.slug)) {
          seen.add(item.slug);
          products.push(item);
        }
      }
      const totalPages = Number(data?.pages) || 1;
      if (page >= totalPages || items.length === 0) break;
    } catch (err) {
      clearTimeout(timer);
      console.warn(`[seo] Could not fetch catalog from ${API_BASE} (${err?.message || err}); continuing with static routes.`);
      break;
    }
  }

  return products;
}

function buildSitemapXml(entries) {
  const urls = entries
    .map(
      ({ loc, lastmod, changefreq, priority }) =>
        `  <url><loc>${escapeHtml(loc)}</loc><lastmod>${escapeHtml(lastmod)}</lastmod><changefreq>${escapeHtml(changefreq)}</changefreq><priority>${escapeHtml(priority)}</priority></url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  const template = await fs.readFile(indexHtmlPath, 'utf8');
  const today = new Date().toISOString().slice(0, 10);

  const products = await fetchCatalogProducts();

  for (const route of STATIC_ROUTES) {
    const html = renderPageHtml(template, {
      title: route.title,
      description: route.description,
      path: route.path,
      image: route.image,
      imageAlt: route.imageAlt,
      ogType: 'website',
      jsonLd: route.getJsonLd(products),
      bodyHtml: route.renderFallbackHtml(),
    });

    const outFile =
      route.path === '/'
        ? indexHtmlPath
        : path.join(DIST_DIR, `${route.path.replace(/^\/+/, '')}.html`);
    await fs.mkdir(path.dirname(outFile), { recursive: true });
    await fs.writeFile(outFile, html, 'utf8');
  }

  const sitemapEntries = STATIC_ROUTES.map((route) => ({
    loc: canonicalUrl(route.path),
    lastmod: today,
    changefreq: route.changefreq,
    priority: route.priority,
  }));

  if (products.length > 0) {
    const productDir = path.join(DIST_DIR, 'product');
    await fs.mkdir(productDir, { recursive: true });

    for (const product of products) {
      const safeSlug = String(product.slug).replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeSlug || safeSlug !== product.slug) continue;

      const priceLabel = formatNaira(product.price);
      const description = `${product.name}${priceLabel ? ` (${priceLabel})` : ''} — ${
        product.blurb || product.spec || 'Unisex streetwear curated by Ranktel Collection.'
      } Shop online with Abuja pickup or nationwide delivery across Nigeria.`;

      const productHtml = renderPageHtml(template, {
        title: `${product.name} | Ranktel Collection`,
        description,
        path: `/product/${product.slug}`,
        image: product.images?.[0] || product.img,
        imageAlt: product.name,
        ogType: 'product',
        jsonLd: buildProductSchema(product),
        bodyHtml: renderProductFallbackHtml(product),
      });

      await fs.writeFile(path.join(productDir, `${product.slug}.html`), productHtml, 'utf8');
      sitemapEntries.push({
        loc: canonicalUrl(`/product/${product.slug}`),
        lastmod: today,
        changefreq: 'weekly',
        priority: '0.8',
      });
    }

    const llmsFullPath = path.join(DIST_DIR, 'llms-full.txt');
    const existingLlmsFull = await fs.readFile(llmsFullPath, 'utf8').catch(() => '');
    if (existingLlmsFull && !existingLlmsFull.includes('## Current Catalog Highlights')) {
      const highlights = products
        .slice(0, 100)
        .map((p) => {
          const price = formatNaira(p.price);
          const cat = p.category ? ` [${p.category}]` : '';
          return `- [${p.name}](${canonicalUrl(`/product/${p.slug}`)})${cat}${price ? ` — ${price}` : ''}`;
        })
        .join('\n');
      await fs.writeFile(
        llmsFullPath,
        `${existingLlmsFull.trimEnd()}\n\n## Current Catalog Highlights\n${highlights}\n`,
        'utf8'
      );
    }
  }

  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), buildSitemapXml(sitemapEntries), 'utf8');
  console.log(
    `[seo] Pre-rendered ${STATIC_ROUTES.length} static routes and ${products.length} product pages; wrote dist/sitemap.xml (${sitemapEntries.length} URLs).`
  );
}

main().catch((err) => {
  console.error('[seo] Pre-render failed:', err);
  process.exit(1);
});
