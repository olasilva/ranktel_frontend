import { Link, useLocation } from 'react-router-dom';
import CopyTrackingCode from '../components/CopyTrackingCode.jsx';
import Seo from '../components/Seo.jsx';
import { naira } from '../format.js';

export default function OrderConfirmed() {
  const { state } = useLocation();
  const order = state?.order;
  return <main className="wrap py-20 text-center sm:py-28">
    <Seo title="Order Confirmation | Ranktel Collection" description="Your Ranktel Collection order confirmation details." path="/order-confirmed" noindex />
    <p className="eyebrow">Ranktel • order confirmation</p>
    <h1 className="display mx-auto mt-5 max-w-3xl text-4xl sm:text-6xl">{order?.pickup ? 'Your order is reserved.' : 'Thank you, your order is confirmed.'}</h1>
    <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm"><span className="label">Order reference</span><strong className="bg-panel2 px-3 py-2">{order?.orderNo || 'Confirmation pending'}</strong></div>
    {order?.promoCode && order?.discount > 0 && <p className="mt-4 text-sm text-emerald-400">Promo {order.promoCode} applied — you saved {naira(order.discount)}.</p>}
    {order?.trackingId && <p className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">Tracking code: <strong className="bg-panel2 px-3 py-2 text-accent">{order.trackingId}</strong><CopyTrackingCode trackingId={order.trackingId} /></p>}
    <p className="mx-auto mt-8 max-w-xl text-sm leading-7 text-muted">Your order and tracking updates are available in your account. Pickup or dispatch details will appear there as the order is processed.</p>
    <div className="mt-10 flex justify-center gap-3"><Link className="btn-cobalt" to="/account">View your orders</Link><Link className="btn-line" to="/new-arrivals">Continue shopping</Link></div>
  </main>;
}
