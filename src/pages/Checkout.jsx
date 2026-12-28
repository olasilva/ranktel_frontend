import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useCart } from '../CartContext.jsx';
import { authTokenKey, createOrder, validatePromo } from '../api.js';
import { naira } from '../format.js';
import { FREE_DELIVERY_THRESHOLD } from '../data.js';
import { PICKUP_STORES, estimateDeliveryFee, getPickupStore } from '../deliveryPricing.js';
import StoreLocationLink from '../components/StoreLocationLink.jsx';
import Seo from '../components/Seo.jsx';

const blank = { name: '', phone: '', email: '', address: '', city: '' };

export default function Checkout() {
  const { user } = useAuth();
  const cart = useCart();
  const { config, configError } = useOutletContext();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...blank, name: user?.name || '', email: user?.email || '' });
  const [delivery, setDelivery] = useState('pickup');
  const [pickupStore, setPickupStore] = useState('kurudu');
  const [payment, setPayment] = useState('paystack');
  const [state, setState] = useState({ busy: false, error: '' });
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState(null);
  const [promoState, setPromoState] = useState({ busy: false, error: '' });
  const orderItems = cart.items.map((item) => ({ slug: item.slug, color: item.color, size: item.size, qty: item.qty }));
  const cartKey = orderItems.map((item) => `${item.slug}|${item.qty}`).join(',');

  useEffect(() => { if (user) setForm((current) => ({ ...current, name: user.name || current.name, email: user.email || current.email })); }, [user]);
  useEffect(() => {
    setPromo(null);
    setPromoState({ busy: false, error: '' });
  }, [cartKey]);
  useEffect(() => {
    if (!config) return;
    setPayment((current) => {
      if (current === 'paystack' && config.paystack) return current;
      if (current === 'store' && delivery === 'pickup') return current;
      if (config.paystack) return 'paystack';
      return delivery === 'pickup' ? 'store' : '';
    });
  }, [config, delivery]);
  if (!user || !localStorage.getItem(authTokenKey)) return <Navigate to="/account" state={{ from: '/checkout', notice: 'Please sign in first to place your order.' }} replace />;
  if (!cart.items.length) return (
    <main className="wrap py-32 text-center">
      <Seo title="Checkout | Ranktel Collection" description="Complete your Ranktel Collection order." path="/checkout" noindex />
      <h1 className="display text-4xl">Your bag is empty.</h1>
      <Link className="btn-cobalt mt-7" to="/new-arrivals">Browse the collection</Link>
    </main>
  );

  const freeDeliveryThreshold = config?.freeDeliveryThreshold ?? FREE_DELIVERY_THRESHOLD;
  const subtotal = promo ? promo.subtotal : cart.subtotal;
  const discount = promo ? promo.discount : 0;
  const deliveryEstimate = delivery === 'ship'
    ? estimateDeliveryFee({
      address: form.address,
      city: form.city,
      subtotal,
      freeThreshold: freeDeliveryThreshold,
      backendShippingFee: config?.shippingFee || 0,
    })
    : { fee: 0, zoneLabel: 'Free store pickup', isEstimate: false };
  const fee = deliveryEstimate.fee;
  const total = Math.max(subtotal - discount, 0) + fee;
  const activePickupStore = getPickupStore(pickupStore);
  const shippingReady = delivery === 'pickup' || (Boolean(form.address.trim()) && Boolean(form.city.trim()));
  const paymentReady = Boolean(config) && shippingReady && (payment === 'paystack' ? config.paystack : payment === 'store' && delivery === 'pickup');
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  async function applyPromo() {
    const code = promoInput.trim();
    if (!code) { setPromoState({ busy: false, error: 'Enter a promo code.' }); return; }
    setPromoState({ busy: true, error: '' });
    try {
      const result = await validatePromo(code, orderItems);
      setPromo(result);
      setPromoInput(result.code);
      setPromoState({ busy: false, error: '' });
    } catch (error) {
      setPromo(null);
      setPromoState({ busy: false, error: error.message });
    }
  }
  function removePromo() {
    setPromo(null);
    setPromoInput('');
    setPromoState({ busy: false, error: '' });
  }
  async function submit(event) {
    event.preventDefault();
    if (!paymentReady) return;
    const phoneClean = form.phone.trim();
    if (!/^[+\d][\d\s()-]{6,}$/.test(phoneClean)) {
      setState({ busy: false, error: 'Please enter a valid phone number (at least 7 digits).' });
      return;
    }
    setState({ busy: true, error: '' });
    try {
      const result = await createOrder({
        items: orderItems,
        customer: { ...form, name: form.name.trim(), phone: phoneClean, email: form.email.trim(), address: form.address.trim(), city: form.city.trim() },
        delivery,
        payment,
        ...(delivery === 'pickup' ? { pickupStore } : { shippingFee: fee }),
        callbackUrl: `${window.location.origin}/order-confirmed`,
        ...(promo ? { promoCode: promo.code } : {}),
      });
      if (result.authorizationUrl) { window.location.href = result.authorizationUrl; return; }
      cart.clear();
      navigate('/order-confirmed', { state: { order: result }, replace: true });
    } catch (error) {
      if (error?.status === 401) {
        navigate('/account', { state: { from: '/checkout', notice: 'Please sign in first to place your order.' }, replace: true });
        return;
      }
      setState({ busy: false, error: error.message });
    }
  }

  return (
    <main className="wrap grid gap-8 py-12 lg:grid-cols-[1fr_380px]">
      <Seo title="Checkout | Ranktel Collection" description="Complete your Ranktel Collection order." path="/checkout" noindex />
      <form onSubmit={submit} className="border border-line bg-panel p-6 sm:p-10">
        <div className="flex items-center gap-3"><span className="bg-accent/10 px-2 py-1 text-xs font-bold text-accent">01</span><h1 className="display text-2xl">Contact protocol</h1></div>
        <p className="label mt-2">Dispatch verification</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <label className="label sm:col-span-2">Full name<input required className="field mt-2" value={form.name} onChange={set('name')} autoComplete="name" /></label>
          <label className="label">Email address<input required type="email" className="field mt-2" value={form.email} onChange={set('email')} autoComplete="email" /></label>
          <label className="label">Mobile contact<input required className="field mt-2" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
        </div>
        <fieldset className="mt-8 space-y-3"><legend className="label mb-3">Delivery method</legend>
          <Choice checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} title="Store pickup (Kurudu or Orozo)" sub="Complimentary • ready in 2 hours" />
          {delivery === 'pickup' && (
            <div className="ml-4 space-y-2 border-l border-line pl-4">
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Pickup store">
                {PICKUP_STORES.map((store) => (
                  <button
                    key={store.id}
                    type="button"
                    role="radio"
                    aria-checked={pickupStore === store.id}
                    onClick={() => setPickupStore(store.id)}
                    className={`border p-3 text-left text-xs ${pickupStore === store.id ? '!border-accent !bg-accent/10 text-white' : 'border-line text-muted hover:text-white'}`}
                  >
                    <b className="block uppercase tracking-wider">{store.name}</b>
                    <span className="mt-1 block text-[11px]">{store.address}</span>
                  </button>
                ))}
              </div>
              <StoreLocationLink config={config} mapUrl={activePickupStore.mapUrl} className="inline-block text-xs text-accent underline">
                View {activePickupStore.shortName} store on map ↗
              </StoreLocationLink>
            </div>
          )}
          <Choice checked={delivery === 'ship'} onChange={() => { setDelivery('ship'); setPayment('paystack'); }} title="Abuja & Nationwide Delivery" sub="Delivery fee calculated automatically from your address" />
        </fieldset>
        {delivery === 'ship' && (
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="label sm:col-span-2">Delivery address<input required className="field mt-2" placeholder="House number, street, area (e.g. Wuse 2)" value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
              <label className="label sm:col-span-2">City / State<input required className="field mt-2" placeholder="e.g. Abuja" value={form.city} onChange={set('city')} /></label>
            </div>
            <div className="border border-line bg-ink/40 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">Estimated delivery fee ({deliveryEstimate.zoneLabel})</span>
                <b className="text-accent">{fee ? naira(fee) : 'Free'}</b>
              </div>
              {!config?.internationalShippingEnabled && (
                <p className="mt-1.5 text-[11px] text-muted">International shipping from China is currently being finalized.</p>
              )}
            </div>
          </div>
        )}
        <fieldset className="mt-8 space-y-3"><legend className="label mb-3">Payment method</legend>
          <Choice checked={payment === 'paystack'} onChange={() => setPayment('paystack')} title="Pay online with Paystack" sub="Card, bank transfer, or USSD" disabled={!config?.paystack} />
          <Choice checked={payment === 'store'} onChange={() => setPayment('store')} title="Pay at store" sub="Kurudu or Orozo pickup only" disabled={delivery !== 'pickup'} />
        </fieldset>
        {!config && <p role={configError ? 'alert' : 'status'} className="mt-4 text-sm text-muted">{configError ? `Could not load payment options: ${configError}` : 'Checking payment options…'}</p>}
        {config && !config.paystack && <p role="status" className="mt-4 text-sm text-muted">Online payments are unavailable right now. Choose pickup and pay at the store.</p>}
        {state.error && <p role="alert" className="mt-5 text-sm text-rose-400">{state.error}</p>}
        <button className="btn-cobalt mt-8 w-full py-4" disabled={state.busy || !paymentReady}>{state.busy ? payment === 'paystack' ? 'Opening Paystack…' : 'Preparing order…' : !config ? 'Checking payment options…' : !paymentReady ? 'Choose an available payment option' : payment === 'paystack' ? `Pay ${naira(total)}` : `Place order • ${naira(total)}`}</button>
      </form>
      <aside className="h-fit border border-line bg-panel p-6">
        <p className="label">Order summary</p>
        <ul className="mt-5 space-y-4">{cart.items.map((item) => <li key={`${item.slug}|${item.color}|${item.size}`} className="flex justify-between gap-3 text-sm"><span>{item.name} × {item.qty}</span><b>{naira(item.price * item.qty)}</b></li>)}</ul>
        <div className="mt-6 border-t border-line pt-5">
          <label className="label" htmlFor="promo-code">Promo code</label>
          <div className="mt-2 flex gap-2">
            <input
              id="promo-code"
              className="field flex-1 uppercase"
              placeholder="e.g. RANKTEL10"
              value={promoInput}
              onChange={(event) => setPromoInput(event.target.value)}
              disabled={promoState.busy}
            />
            <button type="button" className="btn-line shrink-0 px-4" onClick={applyPromo} disabled={promoState.busy}>{promoState.busy ? 'Checking…' : 'Apply'}</button>
          </div>
          {promoState.error && <p role="alert" className="mt-2 text-xs text-rose-400">{promoState.error}</p>}
          {promo && (
            <div className="mt-2 flex items-center justify-between text-xs text-emerald-400">
              <span>{promo.code} applied ({promo.percent}% off)</span>
              <button type="button" className="text-muted underline hover:text-white" onClick={removePromo}>Remove</button>
            </div>
          )}
        </div>
        <div className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
          <div className="flex justify-between"><span className="text-muted">Subtotal</span><b>{naira(subtotal)}</b></div>
          <div className="flex justify-between"><span className="text-muted">{delivery === 'pickup' ? `Pickup (${activePickupStore.shortName})` : 'Delivery fee'}</span><b>{fee ? naira(fee) : 'Free'}</b></div>
          {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Discount ({promo.code})</span><b>−{naira(discount)}</b></div>}
          <div className="flex justify-between pt-2 text-base"><span>Total</span><b>{naira(total)}</b></div>
        </div>
        <Link className="mt-5 inline-block text-xs text-accent underline" to="/bag">Return to bag</Link>
      </aside>
    </main>
  );
}

function Choice({ checked, onChange, title, sub, disabled = false }) {
  return <label className={`flex gap-3 border p-4 ${checked ? 'border-accent bg-accent/5' : 'border-line'} ${disabled ? 'opacity-40' : 'cursor-pointer'}`}><input type="radio" checked={checked} onChange={onChange} disabled={disabled} /> <span><b className="block text-sm">{title}</b><small className="mt-1 block text-muted">{sub}</small></span></label>;
}
