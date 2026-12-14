import { Link } from 'react-router-dom';
import { STORE_PICKUP_ADDRESS } from '../api.js';
import StoreLocationLink from './StoreLocationLink.jsx';

const cols = [
  ['Company', ['Our Stores', 'New Arrivals', 'Sale', 'Contact Us']],
  ['Assistance', ['Track Order', 'FAQs', 'Shipping & Delivery', 'Refund Policy', 'Returns & Exchanges']],
  ['Legal', ['Privacy Policy', 'Terms of Service']],
];

const footerLink = (label) => {
  if (label === 'Track Order') return <Link to="/account" className="hover:text-white">{label}</Link>;
  if (label === 'FAQs') return <Link to="/faq" className="hover:text-white">{label}</Link>;
  if (label === 'Shipping & Delivery') return <Link to="/faq#shipping-and-delivery" className="hover:text-white">{label}</Link>;
  if (label === 'Our Stores') return <Link to="/our-stores" className="hover:text-white">{label}</Link>;
  if (label === 'New Arrivals') return <Link to="/new-arrivals" className="hover:text-white">{label}</Link>;
  if (label === 'Sale') return <Link to="/sale" className="hover:text-white">{label}</Link>;
  if (label === 'Contact Us') return <Link to="/contact-us" className="hover:text-white">{label}</Link>;
  if (label === 'Refund Policy') return <Link to="/refund-policy" className="hover:text-white">{label}</Link>;
  if (label === 'Returns & Exchanges') return <Link to="/returns-exchanges" className="hover:text-white">{label}</Link>;
  if (label === 'Privacy Policy') return <Link to="/privacy-policy" className="hover:text-white">{label}</Link>;
  if (label === 'Terms of Service') return <Link to="/terms-of-service" className="hover:text-white">{label}</Link>;
  return <Link to="/" className="hover:text-white">{label}</Link>;
};

export default function Footer({ config }) {
  return (
    <footer className="bg-foot pb-8 pt-14">
      <div className="wrap grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {cols.map(([h, links]) => (
          <div key={h}><h4 className="label mb-4">{h}</h4><ul className="space-y-2.5 text-sm text-neutral-300">{links.map((l) => <li key={l}>{footerLink(l)}</li>)}</ul></div>
        ))}
        <div>
          <h4 className="label mb-4">Verification &amp; origin</h4>
          <div className="bg-ink/40 p-4"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">Kurudu store pickup</p><p className="mt-1 text-xs text-muted"><StoreLocationLink config={config} className="underline hover:text-white">{config?.pickup || STORE_PICKUP_ADDRESS}</StoreLocationLink></p></div>
          <p className="mt-3 flex flex-wrap gap-2">{(config?.paystack ? ['Paystack', 'Mastercard', 'Visa', 'Verve'] : ['Pay at Store']).map((b) => <span key={b} className="border border-line px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-neutral-300">{b}</span>)}</p>
        </div>
      </div>
      <div className="wrap mt-12 flex flex-wrap justify-between gap-3 border-t border-line pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
        <p className="flex gap-6"><a href="https://instagram.com/ranktel" target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram @ranktel</a><a href="https://www.tiktok.com/@ranktel4" target="_blank" rel="noopener noreferrer" className="hover:text-white">TikTok @ranktel4</a></p>
        <p>© {new Date().getFullYear()} Ranktel Collection. All rights reserved.</p>
      </div>
    </footer>
  );
}
