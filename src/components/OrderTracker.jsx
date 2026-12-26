import { useState } from 'react';
import { naira } from '../format.js';
import { computePickupPin } from '../accountStorage.js';
import CopyTrackingCode from './CopyTrackingCode.jsx';
import StoreLocationLink from './StoreLocationLink.jsx';
import { Close } from './Icons.jsx';
import { sendReview } from '../api.js';

const TRACKING_STEPS = [
  { status: 'paid', label: 'Order placed', detail: 'Payment received.' },
  { status: 'processing', label: 'Being prepared', detail: 'Preparing for dispatch or pickup.' },
  { status: 'shipped', label: 'Dispatched', detail: 'Left Ranktel.' },
  { status: 'out_for_delivery', label: 'Out for delivery', detail: 'With delivery team.' },
  { status: 'completed', label: 'Delivered', detail: 'Order completed.' },
];

const statusLabel = (status) => String(status || '').replaceAll('_', ' ');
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

function PickupQrCode({ code }) {
  const seed = String(code || 'RANKTEL');
  const size = 7;
  const cells = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const isCorner = (r < 2 && c < 2) || (r < 2 && c >= size - 2) || (r >= size - 2 && c < 2);
      const hash = seed.charCodeAt((r * size + c) % seed.length) + r * 13 + c * 7;
      if (isCorner || hash % 2 === 0) cells.push(`${c},${r}`);
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-14 w-14 shrink-0 rounded border border-line bg-white p-1" aria-label={`Pickup QR code ${code}`}>
      {cells.map((key) => {
        const [x, y] = key.split(',').map(Number);
        return <rect key={key} x={x} y={y} width="0.9" height="0.9" fill="#08090d" />;
      })}
    </svg>
  );
}

export default function OrderTracker({
  order,
  config,
  onPayNow,
  onCancelOrder,
  payBusy,
  cancelBusy,
  onBuyAgain,
  userName,
}) {
  const [reviewItem, setReviewItem] = useState(null);
  const [reviewedSlugs, setReviewedSlugs] = useState({});
  const isCancelled = order.status === 'cancelled';
  const isPendingPay = order.status === 'pending_payment' || (order.status === 'awaiting_store_payment' && config?.paystack);
  const isPickup = order.delivery === 'pickup' || order.pickup || order.status === 'awaiting_store_payment' || order.status === 'ready_for_pickup';
  const progressIndex = trackingProgress[order.status] ?? -1;
  const tracking = order.tracking || {};
  const history = Array.isArray(tracking.history) ? tracking.history.slice(-3).reverse() : [];
  const eta = tracking.eta && !Number.isNaN(Date.parse(tracking.eta))
    ? new Date(tracking.eta).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
    : null;
  const pickupPin = computePickupPin(order);

  return (
    <div className="mt-5 border border-line bg-panel2 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="label">Tracking order</p>
          <h3 className="mt-2 text-lg font-bold">{order.orderNo}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs font-bold uppercase ${isCancelled ? 'text-rose-400' : 'text-accent'}`}>
            {statusLabel(order.status)}
          </span>
          {isPendingPay && !isCancelled && (
            <>
              <button
                type="button"
                disabled={payBusy || cancelBusy}
                onClick={() => onPayNow(order)}
                className="btn-cobalt !py-1.5 !px-3"
              >
                {payBusy ? 'Opening Paystack…' : 'Pay now'}
              </button>
              <button
                type="button"
                disabled={payBusy || cancelBusy}
                onClick={() => onCancelOrder(order)}
                className="btn-line !py-1.5 !px-3 !text-rose-300"
              >
                {cancelBusy ? 'Cancelling…' : 'Cancel'}
              </button>
            </>
          )}
        </div>
      </div>

      {isCancelled ? (
        <p className="mt-5 border-l-2 border-rose-400 pl-3 text-sm text-muted">
          This order was cancelled. Contact us if you need help with your order.
        </p>
      ) : (
        <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5 sm:gap-3">
          {TRACKING_STEPS.map((step, index) => {
            const complete = progressIndex >= index;
            const current = progressIndex === index;
            const hasNext = index < TRACKING_STEPS.length - 1;
            return (
              <li key={step.status} className="relative pb-2 sm:pb-0">
                {hasNext && (
                  <>
                    <span
                      aria-hidden="true"
                      className={`absolute left-3 top-6 bottom-[-1rem] w-px sm:hidden ${progressIndex > index ? 'bg-accent' : 'bg-line'}`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute left-6 right-[-0.75rem] top-3 hidden h-px sm:block ${progressIndex > index ? 'bg-accent' : 'bg-line'}`}
                    />
                  </>
                )}
                <div className="relative flex items-start gap-3 sm:block">
                  <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${complete ? 'border-accent bg-accent text-ink' : 'border-line bg-panel2 text-muted'}`}>
                    {complete ? '✓' : index + 1}
                  </span>
                  <div className="sm:mt-3">
                    <p className={`text-xs font-semibold sm:text-sm ${current ? 'text-accent' : complete ? 'text-white' : 'text-muted'}`}>{step.label}</p>
                    <p className="mt-1 text-[11px] leading-4 text-muted">{current ? step.detail : complete ? 'Completed' : 'Pending'}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {order.status === 'awaiting_store_payment' && (
        <p className="mt-5 text-sm text-muted">
          Your <StoreLocationLink config={config} className="underline hover:text-white">Kurudu pickup</StoreLocationLink> order is reserved for 48 hours while awaiting payment at the store, or tap <b>Pay now</b> above to pay online.
        </p>
      )}

      {isPickup && !isCancelled && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border border-line bg-ink/50 p-4">
          <div className="flex items-center gap-3.5">
            <PickupQrCode code={pickupPin} />
            <div>
              <p className="label !text-[9px] text-accent">Store pickup PIN</p>
              <p className="mt-1 font-display text-2xl font-bold tracking-[0.2em] text-white">{pickupPin}</p>
              <p className="mt-1 text-xs text-muted">Show this PIN or QR at the Kurudu counter when collecting.</p>
            </div>
          </div>
          <CopyTrackingCode trackingId={pickupPin} label="pickup PIN" />
        </div>
      )}

      {Array.isArray(order.items) && order.items.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="label !text-[9px]">Items in this order</p>
          <ul className="mt-2.5 space-y-2 text-xs">
            {order.items.map((item, idx) => (
              <li key={`${item.slug || item.name}-${idx}`} className="flex flex-wrap items-center justify-between gap-2 border border-line/70 bg-ink/30 px-3 py-2">
                <div className="min-w-0">
                  <p className="font-semibold text-neutral-100">{item.name}</p>
                  <p className="text-[11px] text-muted">
                    {[item.colorLabel || item.color, item.size ? `Size ${item.size}` : '', `× ${item.qty}`].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-neutral-200">{naira((Number(item.unitPrice) || 0) * (Number(item.qty) || 1))}</span>
                  {item.slug && (
                    <button type="button" onClick={() => onBuyAgain(item)} className="btn-line !py-1 !px-2.5 !text-[10px]">
                      Buy again
                    </button>
                  )}
                  {order.status === 'completed' && (
                    <button
                      type="button"
                      onClick={() => setReviewItem(item)}
                      className="text-[11px] font-semibold text-accent underline"
                    >
                      {reviewedSlugs[item.slug || item.name] ? 'Reviewed ✓' : 'Rate item'}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 grid gap-3 border-t border-line pt-4 text-xs text-muted sm:grid-cols-2">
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
        <p className="sm:text-right">Total: <b className="text-neutral-200">{naira(order.total)}</b></p>
      </div>

      {reviewItem && (
        <ProductReviewModal
          item={reviewItem}
          userName={userName}
          onClose={() => setReviewItem(null)}
          onSubmitted={() => setReviewedSlugs((cur) => ({ ...cur, [reviewItem.slug || reviewItem.name]: true }))}
        />
      )}
    </div>
  );
}

function ProductReviewModal({ item, userName, onClose, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [location, setLocation] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [doneMessage, setDoneMessage] = useState('');

  const pickPhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoPreview(URL.createObjectURL(file));
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await sendReview({
        name: userName || 'Ranktel Customer',
        location: location.trim(),
        size: item.size || '',
        rating,
        title: title.trim() || `${item.name} review`,
        body: body.trim(),
      });
      setDoneMessage(res?.message || 'Thank you for your review!');
      onSubmitted?.();
    } catch (err) {
      setError(err?.message || 'Could not submit review.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`Review ${item.name}`} className="backdrop-enter fixed inset-0 z-50 grid place-items-center bg-black/80 p-4" onClick={onClose}>
      <div data-lenis-prevent className="modal-enter w-full max-w-md border border-white/15 bg-panel p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Delivered item review</p>
            <h3 className="display mt-1 text-xl">{item.name}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close review modal" className="grid h-8 w-8 place-items-center"><Close /></button>
        </div>

        {doneMessage ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-emerald-400">{doneMessage}</p>
            <button type="button" className="btn-cobalt w-full" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div className="flex gap-2" role="radiogroup" aria-label="Star rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`flex-1 py-2 text-lg ${star <= rating ? '!border-accent !bg-accent/15 text-accent' : 'text-neutral-500'}`}
                >
                  ★
                </button>
              ))}
            </div>
            <input className="field" placeholder="City (optional)" value={location} onChange={(e) => setLocation(e.target.value)} />
            <input required className="field" placeholder="Headline" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea required rows="3" className="field" placeholder="How is the fit and quality?" value={body} onChange={(e) => setBody(e.target.value)} />
            <label className="label block">
              Upload photo (optional)
              <input type="file" accept="image/*" onChange={pickPhoto} className="field mt-1.5" />
            </label>
            {photoPreview && <img src={photoPreview} alt="Review upload preview" className="max-h-36 border border-line object-contain" />}
            {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}
            <button type="submit" className="btn-cobalt w-full" disabled={busy}>{busy ? 'Submitting…' : 'Submit review'}</button>
          </form>
        )}
      </div>
    </div>
  );
}
