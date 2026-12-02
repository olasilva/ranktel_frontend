import { useEffect, useState } from 'react';
import { naira } from '../../format.js';
import Loader from '../../components/Loader.jsx';
import CopyTrackingCode from '../../components/CopyTrackingCode.jsx';
import {
  confirmStorePayment, createAdminProduct, deleteAdminProduct, getAdminOrders, getAdminProducts,
  sendAdminMessage, updateAdminOrderStatus, updateAdminProduct, verifyAdminOrderPayment,
} from '../../api.js';

const STATUSES = ['processing', 'ready_for_pickup', 'shipped', 'in_transit', 'out_for_delivery', 'completed', 'cancelled'];
const INVENTORY_APP_URL = import.meta.env.VITE_INVENTORY_APP_URL || 'https://dranks-frontend.vercel.app';
const EMPTY_PRODUCT = {
  name: '', category: 'clothing', price: '', compareAt: '', stock: 'in',
  kicker: 'Ranktel collection', spec: '', blurb: '', image_url: '',
  colors: 'black', sizeType: 'alpha', rangeStart: 36, rangeEnd: 46,
};
const CATEGORY_SIZE_TYPES = { clothing: 'alpha', shoes: 'shoe', bags: 'one', accessories: 'belt' };

const toDateTimeInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function ProductForm({ product, creating, saving, onChange, onSubmit, onCancel }) {
  const set = (field) => (event) => onChange({ ...product, [field]: event.target.value });
  const setCategory = (event) => {
    const category = event.target.value;
    const sizeType = product.sizeType === CATEGORY_SIZE_TYPES[product.category]
      ? CATEGORY_SIZE_TYPES[category]
      : product.sizeType;
    onChange({ ...product, category, sizeType });
  };
  return (
    <form onSubmit={onSubmit} className="mt-5 grid gap-3 border border-cobalt bg-panel p-5 sm:grid-cols-2">
      <h2 className="display text-xl sm:col-span-2">{creating ? 'Add product' : `Edit ${product.name}`}</h2>
      <label className="label">Product name<input required minLength="2" maxLength="120" className="field mt-2" value={product.name} onChange={set('name')} /></label>
      <label className="label">Category
        <select className="field mt-2" value={product.category} onChange={setCategory}>
          {['clothing', 'shoes', 'bags', 'accessories'].map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>
      <label className="label">Price (NGN)<input required type="number" min="0" step="1" className="field mt-2" value={product.price} onChange={set('price')} /></label>
      <label className="label">Compare-at price (optional)<input type="number" min="0" step="1" className="field mt-2" value={product.compareAt ?? ''} onChange={set('compareAt')} /></label>
      <label className="label">Stock status
        <select className="field mt-2" value={product.stock} onChange={set('stock')}>
          <option value="in">In stock</option><option value="low">Low stock</option><option value="out">Out of stock</option>
        </select>
      </label>
      <label className="label">Size type
        <select className="field mt-2" value={product.sizeType} onChange={set('sizeType')}>
          <option value="alpha">Alpha (S–XXL)</option><option value="waist">Waist sizes</option>
          <option value="shoe">EU shoe sizes</option><option value="belt">Belt sizes</option><option value="one">One size</option>
        </select>
      </label>
      {product.sizeType === 'shoe' && (
        <>
          <label className="label">First EU size<input required type="number" min="1" max="99" className="field mt-2" value={product.rangeStart} onChange={set('rangeStart')} /></label>
          <label className="label">Last EU size<input required type="number" min="2" max="100" className="field mt-2" value={product.rangeEnd} onChange={set('rangeEnd')} /></label>
        </>
      )}
      <label className="label">Product label<input maxLength="80" className="field mt-2" value={product.kicker} onChange={set('kicker')} /></label>
      <label className="label">Materials / specification<input maxLength="200" className="field mt-2" value={product.spec} onChange={set('spec')} /></label>
      <label className="label">Colors (comma-separated names)<input required className="field mt-2" placeholder="black, indigo" value={Array.isArray(product.colors) ? product.colors.join(', ') : product.colors} onChange={set('colors')} /></label>
      <label className="label sm:col-span-2">Image URL or public image path<input className="field mt-2" maxLength="2048" placeholder="https://... or clothes.png" value={product.image_url || ''} onChange={set('image_url')} /></label>
      <label className="label sm:col-span-2">Product details<textarea rows="4" maxLength="1000" className="field mt-2" placeholder="Describe fabric, fit, care, or notable features." value={product.blurb} onChange={set('blurb')} /></label>
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-cobalt" disabled={saving}>{saving ? 'Saving…' : creating ? 'Add product' : 'Save product'}</button>
        <button type="button" className="btn-line" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function OrderTrackingForm({ order, onSave, onContact, onVerifyPayment, onConfirmPayment, paymentBusy }) {
  const [status, setStatus] = useState(order.status);
  const [location, setLocation] = useState(order.tracking?.location?.label || '');
  const [eta, setEta] = useState(toDateTimeInput(order.tracking?.eta));
  const [note, setNote] = useState(order.tracking?.note || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStatus(order.status);
    setLocation(order.tracking?.location?.label || '');
    setEta(toDateTimeInput(order.tracking?.eta));
    setNote(order.tracking?.note || '');
  }, [order]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave(order.orderNo, {
        status,
        location: location.trim() ? { label: location.trim() } : null,
        eta: eta ? new Date(eta).toISOString() : null,
        note: note.trim() || null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="border border-line bg-panel p-4">
      <div className="flex flex-wrap justify-between gap-3">
        <b>{order.orderNo}</b>
        <span className="text-xs uppercase text-accent">{order.status.replaceAll('_', ' ')}</span>
      </div>
      <p className="mt-2 text-xs text-muted">
        {order.customer?.name} · {order.customer?.email} · {order.customer?.phone}
      </p>
      <p className="mt-1 text-xs text-muted">
        {order.customer?.address && `${order.customer.address}, `}{order.customer?.city} · {order.delivery} · {order.payment} · {naira(order.total)}
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
        Order code: <b className="text-neutral-200">{order.orderNo}</b>
        <CopyTrackingCode trackingId={order.orderNo} label="order code" />
        · Tracking code: <b className="text-neutral-200">{order.trackingId || 'Not assigned'}</b>
        {order.trackingId && <CopyTrackingCode trackingId={order.trackingId} />}
      </p>
      {order.items?.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-neutral-300">
          {order.items.map((item, index) => <li key={`${item.slug || item.name}-${index}`}>{item.name} · {item.color} · size {item.size} · × {item.qty} · {naira(item.unitPrice)}</li>)}
        </ul>
      )}
      <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={submit}>
        <label className="label">Status
          <select className="field mt-2" value={status} onChange={(event) => setStatus(event.target.value)}>
            {!STATUSES.includes(order.status) && <option value={order.status} disabled>{order.status.replaceAll('_', ' ')}</option>}
            {STATUSES.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
          </select>
        </label>
        <label className="label">Current location
          <input className="field mt-2" maxLength="120" placeholder="e.g. Abuja dispatch hub" value={location} onChange={(event) => setLocation(event.target.value)} />
        </label>
        <label className="label">Estimated arrival
          <input className="field mt-2" type="datetime-local" value={eta} onChange={(event) => setEta(event.target.value)} />
        </label>
        <label className="label">Customer update
          <input className="field mt-2" maxLength="300" placeholder="Optional delivery note" value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
        <div className="flex flex-wrap gap-4 sm:col-span-2">
          <button className="text-xs text-accent underline disabled:opacity-50" disabled={saving}>{saving ? 'Saving…' : 'Save tracking update'}</button>
          <button type="button" className="text-xs text-accent underline" onClick={() => onContact(order)}>Contact customer</button>
          {order.payment === 'paystack' && order.status === 'pending_payment' && (
            <button type="button" className="text-xs text-accent underline disabled:opacity-50" disabled={paymentBusy} onClick={() => onVerifyPayment(order)}>
              {paymentBusy ? 'Checking Paystack…' : 'Verify Paystack payment'}
            </button>
          )}
          {order.payment === 'store' && order.status === 'awaiting_store_payment' && (
            <button type="button" className="text-xs text-accent underline disabled:opacity-50" disabled={paymentBusy} onClick={() => onConfirmPayment(order)}>
              {paymentBusy ? 'Confirming…' : 'Confirm store payment'}
            </button>
          )}
        </div>
      </form>
    </article>
  );
}

export default function Admin() {
  const [key, setKey] = useState(() => sessionStorage.getItem('ranktel-admin-key') || '');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [paymentAction, setPaymentAction] = useState('');
  const [message, setMessage] = useState({ email: '', subject: '', body: '' });
  const [state, setState] = useState({ loading: false, error: '', notice: '' });

  const load = async () => {
    sessionStorage.setItem('ranktel-admin-key', key);
    setState({ loading: true, error: '', notice: '' });
    try {
      const [productData, orderData] = await Promise.all([getAdminProducts(), getAdminOrders()]);
      setProducts(productData);
      setOrders(orderData);
      setState({ loading: false, error: '', notice: '' });
    } catch (error) {
      setState({ loading: false, error: error.message, notice: '' });
    }
  };
  useEffect(() => { if (key) load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const editProduct = (product) => {
    setSelected({
      ...product,
      price: product.price ?? '',
      compareAt: product.compareAt ?? '',
      image_url: product.image_url || '',
      colors: Array.isArray(product.colors) ? product.colors.join(', ') : product.colors || 'black',
      rangeStart: product.rangeStart || 36,
      rangeEnd: product.rangeEnd || 46,
    });
    setCreating(false);
  };
  const saveProduct = async (event) => {
    event.preventDefault();
    setSavingProduct(true);
    setState((current) => ({ ...current, error: '', notice: '' }));
    try {
      const { product } = creating
        ? await createAdminProduct(selected)
        : await updateAdminProduct(selected.slug, selected);
      setProducts((current) => creating
        ? [product, ...current]
        : current.map((item) => item.slug === product.slug ? product : item));
      setSelected(null);
      setCreating(false);
      setState((current) => ({ ...current, error: '', notice: creating ? 'Product added.' : 'Product updated.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
    finally { setSavingProduct(false); }
  };
  const archiveProduct = async (product) => {
    if (!window.confirm(`Remove "${product.name}" from the storefront?`)) return;
    try {
      await deleteAdminProduct(product.slug);
      setProducts((current) => current.filter((item) => item.slug !== product.slug));
      if (selected?.slug === product.slug) setSelected(null);
      setState((current) => ({ ...current, error: '', notice: 'Product removed from the storefront.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
  };
  const acknowledge = async (orderNo, update) => {
    setState((current) => ({ ...current, error: '', notice: '' }));
    try {
      const data = await updateAdminOrderStatus(orderNo, update);
      setOrders((current) => current.map((order) => order.orderNo === orderNo ? data : order));
      setState((current) => ({ ...current, error: '', notice: 'Tracking update saved.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
  };
  const resolvePayment = async (order, method) => {
    const action = `${order.orderNo}:${method}`;
    setPaymentAction(action);
    setState((current) => ({ ...current, error: '', notice: '' }));
    try {
      const result = method === 'paystack'
        ? await verifyAdminOrderPayment(order.orderNo)
        : await confirmStorePayment(order.orderNo);
      const refreshedOrders = await getAdminOrders();
      setOrders(refreshedOrders);
      setState((current) => ({
        ...current,
        error: '',
        notice: result.status === 'paid' ? 'Payment confirmed; the order can now be fulfilled.' : 'Paystack has not confirmed this payment yet.',
      }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
    finally { setPaymentAction(''); }
  };
  const contactOrder = (order) => setMessage({
    email: order.customer?.email || '',
    subject: `Update on order ${order.orderNo}`,
    body: `Hello ${order.customer?.name || 'there'},\n\nHere is an update on your Ranktel order ${order.orderNo} (${order.trackingId || 'tracking code pending'}).`,
  });
  const send = async (event) => {
    event.preventDefault();
    try {
      await sendAdminMessage({ email: message.email, subject: message.subject, message: message.body });
      window.location.href = `mailto:${message.email}?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(message.body)}`;
      setMessage({ email: '', subject: '', body: '' });
      setState((current) => ({ ...current, notice: 'Message queued and email composer opened.' }));
    } catch (error) { setState((current) => ({ ...current, error: error.message })); }
  };

  if (!key || state.error === 'Unauthorized') return (
    <main className="wrap min-h-[calc(100vh-10rem)] py-16">
      <p className="eyebrow">Ranktel operations</p><h1 className="display mt-3 text-4xl">Admin sign in</h1>
      <form className="mt-8 flex max-w-md gap-2" onSubmit={(event) => { event.preventDefault(); load(); }}>
        <input required type="password" className="field" placeholder="Admin key" value={key} onChange={(event) => setKey(event.target.value)} />
        <button className="btn-cobalt">Enter</button>
      </form>
      {state.error && <p className="mt-4 text-sm text-rose-400">{state.error}</p>}
    </main>
  );

  return (
    <main className="wrap py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Ranktel operations</p><h1 className="display mt-3 text-4xl">Admin control</h1></div>
        <div className="flex flex-wrap gap-2">
          <a className="btn-line" href={`${INVENTORY_APP_URL}/admin`} target="_blank" rel="noreferrer">Open inventory admin</a>
          <a className="btn-line" href={`${INVENTORY_APP_URL}/staff`} target="_blank" rel="noreferrer">Open staff orders</a>
          <button className="btn-line" onClick={() => { sessionStorage.removeItem('ranktel-admin-key'); setKey(''); }}>Sign out</button>
        </div>
      </div>
      {state.notice && <p className="mt-5 text-sm text-emerald-400">{state.notice}</p>}
      {state.error && <p className="mt-5 text-sm text-rose-400">{state.error}</p>}
      <section className="mt-8 border border-cobalt bg-panel p-5">
        <p className="label">Inventory &amp; fulfillment</p>
        <p className="mt-2 max-w-3xl text-sm text-muted">Manage the Ranktel storefront catalogue and customer orders here. The connected inventory and staff tools remain available for warehouse operations.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a className="btn-cobalt" href={`${INVENTORY_APP_URL}/admin/products`} target="_blank" rel="noreferrer">Manage products</a>
          <a className="btn-line" href={`${INVENTORY_APP_URL}/staff`} target="_blank" rel="noreferrer">Process incoming orders</a>
        </div>
      </section>
      <section className="mt-10">
        <div className="flex items-center justify-between gap-3"><p className="label">Products</p><button className="btn-cobalt" onClick={() => { setSelected({ ...EMPTY_PRODUCT }); setCreating(true); }}>Add product</button></div>
        <div className="mt-3 overflow-x-auto border border-line">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-panel2 text-xs uppercase tracking-wider text-muted"><tr><th className="p-3">Product</th><th className="p-3">Category / sizes</th><th className="p-3">Price</th><th className="p-3">Stock state</th><th className="p-3">Details</th><th className="p-3" /></tr></thead>
            <tbody>{products.map((product) => (
              <tr key={product.slug} className="border-t border-line">
                <td className="p-3"><b>{product.name}</b><p className="mt-1 text-xs text-muted">{product.kicker}</p></td>
                <td className="p-3 text-muted">{product.category} · {product.sizeType}{product.sizeType === 'shoe' ? ` ${product.rangeStart}–${product.rangeEnd}` : ''}</td>
                <td className="p-3">{naira(product.price)}{product.compareAt && <p className="text-xs text-muted line-through">{naira(product.compareAt)}</p>}</td>
                <td className="p-3">{product.stock || 'in'}</td>
                <td className="max-w-xs p-3 text-xs text-muted">
                  {product.spec && <p>{product.spec}</p>}
                  {product.blurb && <p className="mt-1">{product.blurb}</p>}
                  {!product.spec && !product.blurb && <p>—</p>}
                  <p className="mt-1">Colors: {Array.isArray(product.colors) ? product.colors.join(', ') : product.colors}</p>
                </td>
                <td className="p-3 text-right"><div className="flex justify-end gap-3"><button className="text-accent underline" onClick={() => editProduct(product)}>Edit</button><button className="text-rose-400 underline" onClick={() => archiveProduct(product)}>Remove</button></div></td>
              </tr>
            ))}</tbody>
          </table>
          {!products.length && !state.loading && <p className="p-4 text-sm text-muted">No products in the catalogue.</p>}
        </div>
      </section>
      {selected && <ProductForm product={selected} creating={creating} saving={savingProduct} onChange={setSelected} onSubmit={saveProduct} onCancel={() => { setSelected(null); setCreating(false); }} />}
      <section className="mt-12">
        <p className="label">Orders &amp; live tracking updates</p>
        {state.loading ? <Loader label="Loading orders…" className="mt-4" /> : (
          <div className="mt-3 space-y-3">
            {orders.map((order) => (
              <OrderTrackingForm
                key={order.orderNo}
                order={order}
                onSave={acknowledge}
                onContact={contactOrder}
                onVerifyPayment={(item) => resolvePayment(item, 'paystack')}
                onConfirmPayment={(item) => resolvePayment(item, 'store')}
                paymentBusy={paymentAction.startsWith(`${order.orderNo}:`)}
              />
            ))}
            {!orders.length && <p className="text-sm text-muted">No orders to display.</p>}
          </div>
        )}
      </section>
      <section className="mt-12 max-w-2xl"><p className="label">Customer outreach</p><form onSubmit={send} className="mt-3 space-y-3 border border-line bg-panel p-5"><input required type="email" className="field" placeholder="Customer email" value={message.email} onChange={(e) => setMessage({ ...message, email: e.target.value })} /><input required className="field" placeholder="Subject" value={message.subject} onChange={(e) => setMessage({ ...message, subject: e.target.value })} /><textarea required rows="5" className="field" placeholder="Message" value={message.body} onChange={(e) => setMessage({ ...message, body: e.target.value })} /><button className="btn-cobalt">Reach out to customer</button></form></section>
    </main>
  );
}
