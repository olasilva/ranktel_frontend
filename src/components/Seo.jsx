import { useEffect } from 'react';
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  canonicalUrl,
  resolveImageUrl,
} from '../seo/siteConfig.js';

function upsertMeta(attr, key, content) {
  if (!content) return;
  const selector = `meta[${attr}="${key}"]`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export default function Seo({
  title,
  description,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  imageAlt = SITE_NAME,
  ogType = 'website',
  noindex = false,
  jsonLd = null,
}) {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title || SITE_NAME;
    const url = canonicalUrl(path);
    const resolvedImage = resolveImageUrl(image);
    const robots = noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    upsertLink('canonical', url);

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:locale', 'en_NG');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', resolvedImage);
    upsertMeta('property', 'og:image:alt', imageAlt || fullTitle);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedImage);
    upsertMeta('name', 'twitter:image:alt', imageAlt || fullTitle);

    document.head
      .querySelectorAll('script[type="application/ld+json"][data-ranktel-seo="true"]')
      .forEach((node) => node.remove());

    if (serializedJsonLd) {
      const parsed = JSON.parse(serializedJsonLd);
      const graph = Array.isArray(parsed) ? parsed : [parsed];
      if (graph.length > 0) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-ranktel-seo', 'true');
        script.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': graph,
        });
        document.head.appendChild(script);
      }
    }
  }, [title, description, path, image, imageAlt, ogType, noindex, serializedJsonLd]);

  return null;
}
