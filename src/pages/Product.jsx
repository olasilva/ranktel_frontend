import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { getProduct } from '../api.js';
import Gallery from '../components/Gallery.jsx';
import BuyBox from '../components/BuyBox.jsx';
import Story from '../components/Story.jsx';
import Appraisals from '../components/Appraisals.jsx';
import ProductRow from '../components/ProductRow.jsx';
import Loader from '../components/Loader.jsx';
import Seo from '../components/Seo.jsx';
import { buildProductSchema } from '../seo/siteConfig.js';
import { naira } from '../format.js';

export default function Product() {
  const { slug } = useParams();
  const { openBag } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [selectedColor, setSelectedColor] = useState(null);
  const load = () => { setData(null); setError(''); setSelectedColor(null); getProduct(slug).then(setData).catch((e) => setError(e.message)); };
  useEffect(load, [slug]);

  if (error) return (
    <div className="wrap py-32 text-center">
      <Seo
        title="Product Not Found | Ranktel Collection"
        description="This Ranktel Collection item could not be found."
        path={`/product/${slug}`}
        noindex
      />
      <p className="text-muted">{error}</p>
      <div className="mt-4 flex justify-center gap-3"><button className="btn-line" onClick={load}>Try again</button><Link to="/clothing" className="btn-cobalt">Browse clothing</Link></div>
    </div>
  );
  if (!data) return (
    <>
      <Seo
        title="Loading Product | Ranktel Collection"
        description="Shop unisex streetwear, footwear, bags, and accessories at Ranktel Collection."
        path={`/product/${slug}`}
      />
      <Loader label="Loading product…" className="wrap justify-center py-40" />
    </>
  );
  const { product: p, reviews, related, config } = data;
  const activeColor = selectedColor || p.colors?.[0];
  const colorVariant = Array.isArray(p.colorVariants)
    ? p.colorVariants.find((v) => String(v.color || '').toLowerCase() === String(activeColor?.name || '').toLowerCase())
    : null;
  const galleryImages = (colorVariant?.images?.length ? colorVariant.images : activeColor?.images?.length ? activeColor.images : p.images) || [];
  const seoDescription = `${p.name} (${naira(p.price)}) — ${p.blurb || p.spec || 'Unisex streetwear curated by Ranktel Collection.'} Shop online with Abuja store pickup or nationwide delivery across Nigeria.`;
  return (
    <main>
      <Seo
        title={`${p.name} | Ranktel Collection`}
        description={seoDescription}
        path={`/product/${p.slug}`}
        image={p.images?.[0]}
        imageAlt={p.name}
        ogType="product"
        jsonLd={buildProductSchema(p, reviews)}
      />
      <section className="wrap grid gap-8 py-8 lg:grid-cols-[1fr_380px]">
        <Gallery key={`${p.slug}-${activeColor?.name || 'default'}`} images={galleryImages} alt={p.name} />
        <BuyBox key={p.slug} p={p} config={config} onAdded={openBag} selectedColor={activeColor} onSelectColor={setSelectedColor} />
      </section>
      {p.story && <Story s={p.story} />}
      {p.stats && <Appraisals p={p} reviews={reviews} />}
      {related.look && <ProductRow id="look" eyebrow="Curated wardrobe" title="Complete the look" aside="Style formula: 04 denim core" items={related.look} />}
      {related.alike && <ProductRow id="alike" eyebrow={related.look ? 'Discover alternatives' : 'More from this collection'} title="You may also like" aside="View all →" items={related.alike} dark />}
    </main>
  );
}
