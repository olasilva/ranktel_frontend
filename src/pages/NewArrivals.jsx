import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { getCatalog, getHome } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import Loader from '../components/Loader.jsx';
import StoreLocationLink from '../components/StoreLocationLink.jsx';

export default function NewArrivals() {
  const { config } = useOutletContext();
  const [state, setState] = useState({ loading: true, error: '', notice: '', items: [] });
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await getHome();
        if (!Array.isArray(result.arrivals)) throw new Error('The home API returned an unexpected arrivals response.');
        if (active) setState({ loading: false, error: '', notice: '', items: result.arrivals });
      } catch {
        try {
          const result = await getCatalog({ category: 'clothing', sort: 'newest', page: 1, limit: 12 });
          if (!Array.isArray(result.items)) throw new Error('The catalogue API returned an unexpected response.');
          if (active) setState({ loading: false, error: '', notice: 'Featured drops are unavailable; showing the latest clothing instead.', items: result.items });
        } catch (error) {
          if (active) setState({ loading: false, error: error.message, notice: '', items: [] });
        }
      }
    };
    load();
    return () => { active = false; };
  }, []);
  return <main className="wrap py-12 sm:py-16">
    <nav className="label">Home / New arrivals / <span className="text-accent">Drop 04 — Nocturne Transit</span></nav>
    <p className="eyebrow mt-12">Seasonal capsule deployment</p><h1 className="display mt-4 text-5xl sm:text-7xl">New arrivals<span className="text-accent">.</span><br /><span className="text-muted">Drop 04</span></h1>
    <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">Limited seasonal artifacts engineered between <StoreLocationLink config={config} className="underline hover:text-white">Kurudu Atelier Abuja</StoreLocationLink> and nocturnal Lagos corridors.</p>
    {state.notice && <p role="status" className="mt-5 text-sm text-muted">{state.notice}</p>}
    {state.error && <p role="alert" className="mt-10 text-sm text-rose-400">{state.error}</p>}
    {state.loading ? <Loader label="Loading the latest drop…" className="justify-center py-20" /> : <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">{state.items.map((item) => <ProductCard key={item.slug} it={item} />)}</div>}
  </main>;
}
