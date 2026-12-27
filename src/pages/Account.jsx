import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { getMyOrders, getReferral } from '../api.js';
import { getPickupStore } from '../deliveryPricing.js';
import { naira } from '../format.js';
import Loader from '../components/Loader.jsx';
import CopyTrackingCode from '../components/CopyTrackingCode.jsx';
import StoreLocationLink from '../components/StoreLocationLink.jsx';
import Seo from '../components/Seo.jsx';

const TRACKING_REFRESH_MS = 30000;

const TRACKING_STEPS = [
  { status: 'paid', label: 'Order placed', detail: 'Your payment has been received.' },
  { status: 'processing', label: 'Being prepared', detail: 'Your order is being prepared for dispatch or pickup.' },
  { status: 'shipped', label: 'Dispatched', detail: 'Your order has left Ranktel and is on its way.' },
  { status: 'out_for_delivery', label: 'Out for delivery', detail: 'Your order is with the delivery team.' },
  { status: 'completed', label: 'Delivered', detail: 'Your order has been completed.' },
];

const statusLabel = (status) => {
  if (status === 'pending_payment' || status === 'awaiting_store_payment') return 'Payment pending';
  return status.replaceAll('_', ' ');
};
const trackingProgress = {
  pending_payment: -1,
  awaiting_store_payment: -1,
  paid: 0,
  processing: 1,
  ready_for_pickup: 1,
  shipped: 2,
  in_transit: 2,
  out_for_delivery: 3,
  completed: 4,
};

function OrderTracker({ order, config }) {
  const isCancelled = order.status === 'cancelled';
  const progressIndex = trackingProgress[order.status] ?? -1;
  const tracking = order.tracking || {};
  const history = Array.isArray(tracking.history) ? tracking.history.slice(-3).reverse() : [];
  const eta = tracking.eta && !Number.isNaN(Date.parse(tracking.eta))
    ? new Date(tracking.eta).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
    : null;

  return (
    <div className="mt-5 border border-line bg-panel2 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="label">Tracking order</p>
          <h3 className="mt-2 text-lg font-bold">{order.orderNo}</h3>
        </div>
        <span className={`text-xs font-bold uppercase ${isCancelled ? 'text-rose-400' : (order.status === 'pending_payment' || order.status === 'awaiting_store_payment') ? 'text-amber-300' : 'text-accent'}`}>
          {statusLabel(order.status)}
        </span>
      </div>

      {isCancelled ? (
        <p className="mt-5 border-l-2 border-rose-400 pl-3 text-sm text-muted">
          This order was cancelled. Contact us if you need help with your order.
        </p>
      ) : (
        <ol className="mt-6 grid gap-5 sm:grid-cols-4">
          {TRACKING_STEPS.map((step, index) => {
            const complete = progressIndex >= index;
            const current = progressIndex === index;
            return (
              <li key={step.status} className="relative">
                {index < TRACKING_STEPS.length - 1 && <span className={`absolute left-3 top-3 hidden h-px w-[calc(100%-1rem)] sm:block ${progressIndex > index ? 'bg-accent' : 'bg-line'}`} />}
                <div className="relative flex gap-3 sm:block">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${complete ? 'border-accent bg-accent text-ink' : 'border-line text-muted'}`}>
                    {complete ? '✓' : index + 1}
                  </span>
                  <div className="sm:mt-3">
                    <p className={`text-sm font-semibold ${current ? 'text-accent' : complete ? 'text-white' : 'text-muted'}`}>{step.label}</p>
                    <p className="mt-1 text-xs leading-5 text-muted">{current ? step.detail : complete ? 'Completed' : 'Not started'}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {order.status === 'awaiting_store_payment' && (() => {
        const store = getPickupStore(order.pickupStore);
        return (
          <p className="mt-5 text-sm text-muted">
            Your <StoreLocationLink config={config} mapUrl={store.mapUrl} className="underline hover:text-white">{store.shortName} pickup</StoreLocationLink> order is reserved for 48 hours while awaiting payment at the store.
          </p>
        );
      })()}

      <div className="mt-6 grid gap-3 border-t border-line pt-4 text-xs text-muted sm:grid-cols-2">
        <p>Current location: <b className="text-neutral-200">{tracking.location?.label || 'Awaiting dispatch update'}</b></p>
        <p>Estimated arrival: <b className="text-neutral-200">{eta || 'Not set yet'}</b></p>
        {tracking.note && <p className="sm:col-span-2">Latest note: <b className="text-neutral-200">{tracking.note}</b></p>}
        {history.length > 0 && (
          <div className="space-y-2 sm:col-span-2">
            <p className="label">Recent updates</p>
            {history.map((entry, index) => (
              <p key={`${entry.at}-${index}`} className="flex flex-wrap gap-x-2">
                <span>{entry.at ? new Date(entry.at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : statusLabel(entry.status)}</span>
                {entry.location?.label && <span>· {entry.location.label}</span>}
                {entry.eta && <span>· ETA {new Date(entry.eta).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
                {entry.note && <span>· {entry.note}</span>}
              </p>
            ))}
          </div>
        )}
        <p className="flex flex-wrap items-center gap-2">
          Tracking code: <b className="text-neutral-200">{order.trackingId || 'Assigned when dispatched'}</b>
          {order.trackingId && <CopyTrackingCode trackingId={order.trackingId} />}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <span>Total: <b className="text-neutral-200">{naira(order.total)}</b></span>
          {!isCancelled && order.status !== 'pending_payment' && (
            <button type="button" onClick={() => window.print()} className="text-xs text-accent underline print:hidden">
              Print confirmation
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Account() {
  const { user, signOut } = useAuth();
  const { config } = useOutletContext();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [referral, setReferral] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const updateOrders = useCallback(async () => {
    const orderData = await getMyOrders();
    setOrders(orderData.orders);
    setSelectedOrder((current) => orderData.orders.find((order) => order.orderNo === current?.orderNo) || orderData.orders[0] || null);
  }, []);
  const loadAccount = useCallback(async () => {
    const [, referralData] = await Promise.all([updateOrders(), getReferral()]);
    setReferral(referralData);
  }, [updateOrders]);

  useEffect(() => {
    loadAccount()
      .catch((e) => {
        if (e?.status !== 401) setError(e.message);
      })
      .finally(() => setLoading(false));
  }, [loadAccount]);

  const hasActiveOrders = orders.some((order) => !['completed', 'cancelled'].includes(order.status));
  useEffect(() => {
    if (!hasActiveOrders) return undefined;
    const intervalId = window.setInterval(() => {
      updateOrders().catch((e) => {
        if (e?.status !== 401) setError(e.message);
      });
    }, TRACKING_REFRESH_MS);
    return () => window.clearInterval(intervalId);
  }, [hasActiveOrders, updateOrders]);

  const refresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      await loadAccount();
    } catch (e) {
      if (e?.status !== 401) setError(e.message);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <main className="wrap min-h-[calc(100vh-10rem)] py-16">
      <Seo title="My Account & Orders | Ranktel Collection" description="View and track your Ranktel Collection orders." path="/account" noindex />
      <p className="eyebrow print:hidden">Your Ranktel</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-5 print:hidden">
        <div><h1 className="display text-4xl sm:text-5xl">Account</h1><p className="mt-3 text-sm text-muted">{user?.email}</p></div>
        <div className="flex gap-2"><Link className="btn-line" to="/favorites">Favorites</Link><button className="btn-line" onClick={signOut}>Sign out</button></div>
      </div>
      {error && <p role="alert" className="mt-8 text-sm text-rose-400 print:hidden">{error}</p>}
      <section className="mt-12 grid gap-4 lg:grid-cols-[1.4fr_1fr] print:mt-0 print:block">
        <div className="border border-line bg-panel p-6 print:border-0 print:bg-transparent print:p-0">
          <p className="label print:hidden">Orders &amp; tracking</p>
          <h2 className="mt-3 text-xl font-bold print:mt-0">Order confirmation</h2>
          {loading ? <Loader label="Loading your orders…" className="mt-5" /> : orders.length === 0 ? <p className="mt-2 text-sm text-muted">Your order history will appear here as you shop.</p> : (
            <>
              <div className="mt-5 flex gap-2 overflow-x-auto pb-1 print:hidden">
                {orders.map((order) => (
                  <button
                    key={order.id || order.orderNo}
                    className={`shrink-0 border px-3 py-2 text-left text-xs transition ${selectedOrder?.orderNo === order.orderNo ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted hover:border-accent'}`}
                    onClick={() => setSelectedOrder(order)}
                  >
                    <b className="block text-white">{order.orderNo}</b>
                    <span className="mt-1 block uppercase">{statusLabel(order.status)}</span>
                  </button>
                ))}
              </div>
              {selectedOrder && <OrderTracker order={selectedOrder} config={config} />}
              {selectedOrder?.items?.length > 0 && <p className="mt-4 text-xs text-muted">{selectedOrder.items.map((item) => `${item.name} × ${item.qty}`).join(', ')}</p>}
              {hasActiveOrders && <p className="mt-3 text-xs text-muted print:hidden">Tracking refreshes automatically every 30 seconds while your order is active.</p>}
            </>
          )}
          {!loading && <button className="mt-5 text-xs text-accent underline disabled:opacity-50 print:hidden" disabled={refreshing} onClick={refresh}>{refreshing ? 'Refreshing…' : 'Refresh tracking'}</button>}
          <Link className="mt-5 inline-block text-sm text-accent hover:underline print:hidden" to="/">Continue shopping →</Link>
        </div>
        <div className="space-y-4 print:hidden">
          <div className="border border-line bg-panel p-6"><p className="label">Refer &amp; earn</p><h2 className="mt-3 text-xl font-bold">Share Ranktel</h2><p className="mt-2 text-sm text-muted">Share your referral code with a friend. Rewards are credited when their first order is paid.</p><div className="mt-4 flex items-center justify-between gap-3 border border-line bg-panel2 p-3"><code className="text-accent">{referral?.code || 'Loading…'}</code><button className="text-xs underline" onClick={() => navigator.clipboard?.writeText(referral?.code || '')}>Copy</button></div><p className="mt-3 text-xs text-muted">{referral?.completed || 0} successful referrals · {naira(referral?.earned || 0)} earned</p></div>
          <div className="border border-line bg-panel p-6"><p className="label">Profile</p><h2 className="mt-3 text-xl font-bold">{user?.name || 'Ranktel member'}</h2><p className="mt-2 text-sm text-muted">{user?.email}</p></div>
        </div>
      </section>
    </main>
  );
}
