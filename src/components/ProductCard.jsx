import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../CartContext.jsx';
import { naira } from '../format.js';
import { TONES } from '../data.js';
import Photo from './Photo.jsx';
import SpotlightCard from './SpotlightCard.jsx';
import { Chevron, Heart } from './Icons.jsx';

export default function ProductCard({ it }) {
  const wl = useWishlist();
  const on = wl.has(it.slug);
  const [expanded, setExpanded] = useState(false);
  const details = [it.blurb, it.meta].map((value) => String(value || '').trim()).filter(Boolean);

  return (
    <SpotlightCard className="self-start">
      <article className="card-motion group relative bg-panel">
      <Link to={`/product/${it.slug}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
        <Photo img={it.img} alt={it.name} className="aspect-[4/5]" light />
        <div className="p-3 sm:p-4">
          <h3 className="min-h-[2.4rem] line-clamp-2 font-display text-sm font-medium leading-tight sm:text-base">{it.name}</h3>
          <p className="mt-2 flex flex-wrap items-baseline gap-2">
            <b className="text-sm sm:text-base">{naira(it.price)}</b>
            {it.compareAt && <s className="text-xs text-muted">{naira(it.compareAt)}</s>}
            {it.stockState === 'out' && <span className="label ml-auto !text-[9px]">Out of stock</span>}
          </p>
        </div>
      </Link>
      {details.length > 0 && (
        <div className="border-t border-line px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
          <button
            type="button"
            onClick={() => setExpanded((open) => !open)}
            aria-expanded={expanded}
            className="flex w-full items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-white"
          >
            <span>{expanded ? 'Show less' : 'Read more'}</span>
            <Chevron open={expanded} />
          </button>
          {expanded && (
            <div className="mt-2 space-y-2 text-xs leading-relaxed text-neutral-300 sm:text-sm">
              {it.blurb && <p>{it.blurb}</p>}
              {it.meta && <p className="text-muted">{it.meta}</p>}
            </div>
          )}
        </div>
      )}
      {it.badge && <span className={`absolute left-2 top-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest ${TONES[it.badge.tone]}`}>{it.badge.text}</span>}
      <button onClick={() => wl.toggle(it.slug)} aria-pressed={on} aria-label={on ? `Remove ${it.name} from wishlist` : `Save ${it.name} to wishlist`} className={`absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-ink/80 hover:bg-ink ${on ? 'text-accent' : ''}`}><Heart filled={on} /></button>
    </article>
    </SpotlightCard>
  );
}
