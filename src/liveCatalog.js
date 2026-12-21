import { getCatalog } from './api.js';

export const LIVE_CATEGORIES = ['clothing', 'shoes', 'bags', 'accessories', 'sale'];
const PAGE_LIMIT = 24;
const MAX_PAGES_PER_CATEGORY = 20;
const FRESH_MS = 5 * 1000;

let cache = { items: null, fetchedAt: 0 };
let inFlight = null;

export function getCachedLiveCatalog() {
  return cache.items || [];
}

async function fetchCategoryAll(category) {
  const first = await getCatalog(
    { category, sort: 'newest', page: 1, limit: PAGE_LIMIT },
    { cache: 'no-store' },
  );
  const collected = Array.isArray(first.items) ? [...first.items] : [];
  const totalPages = Math.min(Number(first.pages) || 1, MAX_PAGES_PER_CATEGORY);
  if (totalPages > 1) {
    const rest = await Promise.allSettled(
      Array.from({ length: totalPages - 1 }, (_, i) => (
        getCatalog(
          { category, sort: 'newest', page: i + 2, limit: PAGE_LIMIT },
          { cache: 'no-store' },
        )
      )),
    );
    rest.forEach((result) => {
      if (result.status === 'fulfilled' && Array.isArray(result.value.items)) {
        collected.push(...result.value.items);
      }
    });
  }
  return collected;
}

export async function fetchAllLiveProducts({ force = false } = {}) {
  if (!force && cache.items && Date.now() - cache.fetchedAt < FRESH_MS) {
    return cache.items;
  }
  if (!force && inFlight) {
    return inFlight;
  }

  const run = (async () => {
    const results = await Promise.allSettled(
      LIVE_CATEGORIES.map((category) => fetchCategoryAll(category)),
    );
    const seen = new Set();
    const merged = [];
    let succeeded = 0;
    let firstError = null;

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        succeeded += 1;
        result.value.forEach((item) => {
          if (!item?.slug || seen.has(item.slug)) return;
          seen.add(item.slug);
          merged.push(item);
        });
      } else if (!firstError) {
        firstError = result.reason;
      }
    });

    if (succeeded === 0) {
      throw firstError || new Error('Could not load live products right now.');
    }

    cache = { items: merged, fetchedAt: Date.now() };
    return merged;
  })();

  inFlight = run;
  try {
    return await run;
  } finally {
    if (inFlight === run) inFlight = null;
  }
}

export function interleaveByCategory(items, limit = 8) {
  const buckets = LIVE_CATEGORIES
    .map((cat) => items.filter((item) => String(item.category || '').toLowerCase() === cat))
    .filter((bucket) => bucket.length > 0);
  const out = [];
  const seen = new Set();
  const max = buckets.reduce((acc, b) => Math.max(acc, b.length), 0);
  for (let i = 0; i < max && out.length < limit; i += 1) {
    for (const bucket of buckets) {
      const item = bucket[i];
      if (!item?.slug || seen.has(item.slug)) continue;
      seen.add(item.slug);
      out.push(item);
      if (out.length >= limit) break;
    }
  }
  return out;
}
