import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchAllLiveProducts, getCachedLiveCatalog } from '../liveCatalog.js';
import { naira } from '../format.js';
import Photo from './Photo.jsx';
import Loader from './Loader.jsx';
import { Close, Search } from './Icons.jsx';

const SEARCH_CATEGORIES = [
  ['all', 'All'],
  ['clothing', 'Clothing'],
  ['shoes', 'Shoes'],
  ['bags', 'Bags'],
  ['accessories', 'Accessories'],
  ['sale', 'Sale'],
];

export default function SearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [items, setItems] = useState(() => getCachedLiveCatalog());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  const fetchCatalog = (force = true) => {
    setLoading(true);
    setError('');
    fetchAllLiveProducts({ force })
      .then((list) => {
        setItems(list);
        setLoading(false);
      })
      .catch((err) => {
        setError(err?.message || 'Unable to load live products right now.');
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCloseRef.current?.();
    };
    window.addEventListener('keydown', onKeyDown);
    const cached = getCachedLiveCatalog();
    if (cached.length > 0) setItems(cached);
    fetchCatalog(true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const queryMatched = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return items;
    const tokens = trimmed.split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      const haystack = [
        item.name,
        item.category,
        item.kicker,
        item.blurb,
        item.meta,
        item.slug,
      ].filter(Boolean).join(' ').toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [items, query]);

  const counts = useMemo(() => {
    const map = { all: queryMatched.length };
    queryMatched.forEach((item) => {
      const key = String(item.category || '').toLowerCase();
      if (key) map[key] = (map[key] || 0) + 1;
    });
    return map;
  }, [queryMatched]);

  const filtered = useMemo(() => {
    const byCat = category === 'all'
      ? queryMatched
      : queryMatched.filter((item) => String(item.category || '').toLowerCase() === category);
    return query.trim() ? byCat : byCat.slice(0, 8);
  }, [queryMatched, category, query]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (filtered.length > 0) {
      const first = filtered[0];
      onClose();
      navigate(`/product/${first.slug}`);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
      className="backdrop-enter fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 px-4 pb-8 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="modal-enter w-full max-w-2xl border border-white/15 bg-ink/95 shadow-2xl backdrop-blur-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <span className="text-muted"><Search /></span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search jeans, tees, sneakers, slides, boots…"
            aria-label="Search Ranktel catalog"
            className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); inputRef.current?.focus(); }}
              className="!border-0 !bg-transparent !px-2 !py-1 !shadow-none text-[10px] font-bold uppercase tracking-widest text-muted hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-9 w-9 shrink-0 place-items-center"
          >
            <Close />
          </button>
        </form>

        <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3 sm:px-5">
          {SEARCH_CATEGORIES.map(([key, label]) => {
            const count = counts[key] || 0;
            if (key !== 'all' && count === 0 && category !== key) return null;
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(key)}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] ${active ? '!border-cobalt !bg-cobalt text-white' : 'text-neutral-300 hover:text-white'}`}
              >
                {label} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        <div data-lenis-prevent className="max-h-[60vh] overflow-y-auto p-4 sm:p-5">
          {loading && items.length === 0 && (
            <Loader label="Loading live products…" className="justify-center py-12" />
          )}

          {error && items.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-sm text-muted">{error}</p>
              <button type="button" onClick={() => fetchCatalog(true)} className="btn-line mt-4">Try again</button>
            </div>
          )}

          {!loading && !error && query.trim() && filtered.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-sm text-muted">No pieces matched &ldquo;{query.trim()}&rdquo;.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Link to="/clothing" onClick={onClose} className="btn-line">Browse clothing</Link>
                <Link to="/shoes" onClick={onClose} className="btn-cobalt">Browse shoes</Link>
              </div>
            </div>
          )}

          {filtered.length > 0 && (
            <>
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="label">
                  {query.trim()
                    ? `${filtered.length} result${filtered.length === 1 ? '' : 's'} for “${query.trim()}”`
                    : `${items.length} live products`}
                </p>
                {loading && <span className="label !text-[9px] text-accent">Refreshing…</span>}
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {filtered.map((item) => (
                  <li key={item.slug}>
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={onClose}
                      className="group flex items-center gap-3 border border-line bg-panel p-2.5 transition hover:border-white/30 hover:bg-panel2"
                    >
                      <Photo img={item.img} alt={item.name} className="h-16 w-14 shrink-0" light />
                      <div className="min-w-0 flex-1">
                        <p className="label !text-[9px]">{item.category}</p>
                        <p className="mt-0.5 truncate font-display text-sm font-medium uppercase group-hover:text-accent">{item.name}</p>
                        <p className="mt-1 flex flex-wrap items-baseline gap-2 text-xs">
                          <b className="text-white">{naira(item.price)}</b>
                          {item.compareAt && <s className="text-muted">{naira(item.compareAt)}</s>}
                          {item.stockState === 'out' && <span className="label !text-[9px]">Out of stock</span>}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
