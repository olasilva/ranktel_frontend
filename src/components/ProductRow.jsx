import { useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from './Photo.jsx';
import { naira } from '../format.js';
import { Chevron } from './Icons.jsx';
import ScrollReveal from './ScrollReveal.jsx';

export default function ProductRow({ id, eyebrow, title, aside, items, dark }) {
  return (
    <section id={id} className={`py-14 ${dark ? 'bg-[#0f0f13]' : ''}`}>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="eyebrow">{eyebrow}</p><h2 className="display mt-3 text-3xl">{title}</h2></div>
          <Link to="/clothing" className="label hover:text-white">{aside}</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 items-start gap-4 lg:grid-cols-4">
          {items.map((it, i) => (
            <ScrollReveal key={it.slug} delay={i * 80}>
              <RowCard it={it} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function RowCard({ it }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <article className="card-motion group bg-panel">
      <Link to={`/product/${it.slug}`} className="block">
        <Photo img={it.img} alt={it.name} className="aspect-[3/4]">
          <span className="absolute left-2 top-2 bg-ink/80 px-2 py-1 text-[9px] font-bold uppercase tracking-widest">{it.tag}</span>
        </Photo>
        <div className="p-4">
          <h3 className="text-xs font-bold uppercase leading-snug tracking-wide sm:text-sm">{it.name}</h3>
          <p className="mt-2 text-sm font-semibold">{naira(it.price)}</p>
        </div>
      </Link>
      {it.series && (
        <div className="border-t border-line px-4 pb-3 pt-2">
          <button
            type="button"
            onClick={() => setExpanded((open) => !open)}
            aria-expanded={expanded}
            className="flex w-full items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-white"
          >
            <span>{expanded ? 'Show less' : 'Read more'}</span>
            <Chevron open={expanded} />
          </button>
          {expanded && <p className="mt-2 text-xs leading-relaxed text-neutral-300 sm:text-sm">{it.series}</p>}
        </div>
      )}
    </article>
  );
}
