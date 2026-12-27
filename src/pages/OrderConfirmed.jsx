import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import CopyTrackingCode from '../components/CopyTrackingCode.jsx';
import Seo from '../components/Seo.jsx';
import ServiceRatingPopup from '../components/ServiceRatingPopup.jsx';
import { naira } from '../format.js';

export default function OrderConfirmed() {
  const { state } = useLocation();
  const order = state?.order;
  const [ratingOpen, setRatingOpen] = useState(false);
  const isPaid = order?.status === 'paid' || state?.justPaid || order?.payment === 'paystack';
  const isPaymentPending = order?.status === 'pending_payment' || order?.status === 'awaiting_store_payment';

  useEffect(() => {
    if (isPaymentPending) return undefined;
    const key = `ranktel-rated:${order?.orderNo || 'latest'}`;
    try {
      if (sessionStorage.getItem(key)) return undefined;
      sessionStorage.setItem(key, '1');
    } catch {
      // Ignore storage restrictions.
    }
    const timer = window.setTimeout(() => setRatingOpen(true), 500);
    return () => window.clearTimeout(timer);
  }, [order?.orderNo, isPaymentPending]);

  return (
    <main className="wrap py-16 text-center sm:py-24">
      <Seo title="Order Confirmation | Ranktel Collection" description="Your Ranktel Collection order confirmation details." path="/order-confirmed" noindex />
      <p className="eyebrow">Ranktel • order confirmation</p>
      <h1 className="display mx-auto mt-5 max-w-3xl text-4xl sm:text-6xl">
        {isPaymentPending ? 'Payment pending' : order?.pickup ? 'Your order is reserved.' : 'Thank you, your order is confirmed.'}
      </h1>

      <div className="mx-auto mt-8 max-w-xl border border-line bg-panel p-6 text-left">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <span className="label block">Order reference</span>
            <strong className="mt-1 block text-lg text-white">{order?.orderNo || 'Confirmation pending'}</strong>
          </div>
          <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${isPaymentPending ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
            {isPaymentPending ? 'Payment pending' : isPaid ? 'Payment successful' : 'Confirmed'}
          </span>
        </div>

        <div className="mt-4 space-y-2 text-sm">
          {order?.trackingId && (
            <p className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted">Tracking code</span>
              <span className="flex items-center gap-2">
                <strong className="text-accent">{order.trackingId}</strong>
                <CopyTrackingCode trackingId={order.trackingId} />
              </span>
            </p>
          )}
          {typeof order?.total === 'number' && (
            <p className="flex justify-between">
              <span className="text-muted">Total</span>
              <strong className="text-white">{naira(order.total)}</strong>
            </p>
          )}
          {order?.promoCode && order?.discount > 0 && (
            <p className="flex justify-between text-emerald-400">
              <span>Promo ({order.promoCode})</span>
              <span>−{naira(order.discount)}</span>
            </p>
          )}
        </div>

        {!isPaymentPending && (
          <div className="mt-6 border-t border-line pt-4 text-center print:hidden">
            <button type="button" onClick={() => window.print()} className="btn-cobalt w-full sm:w-auto">
              Print order confirmation
            </button>
          </div>
        )}
      </div>

      <p className="mx-auto mt-8 max-w-xl text-sm leading-7 text-muted print:hidden">
        Your order and tracking updates are available in your account. Pickup or dispatch details will appear there as the order is processed.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
        <Link className="btn-cobalt" to="/account">View your orders</Link>
        <Link className="btn-line" to="/new-arrivals">Continue shopping</Link>
        <button type="button" className="btn-line" onClick={() => setRatingOpen(true)}>Rate our service</button>
      </div>
      <ServiceRatingPopup
        open={ratingOpen}
        onClose={() => setRatingOpen(false)}
        orderNo={order?.orderNo}
      />
    </main>
  );
}
