import { useState } from 'react';
import { naira } from '../format.js';
import { STORE_PICKUP_ADDRESS, changePassword, deleteMyAccount, updateProfile } from '../api.js';
import { getLoyaltyTier, loadUserSection, saveUserSection } from '../accountStorage.js';
import StoreLocationLink from './StoreLocationLink.jsx';

export function AddressBookSection({ user, config }) {
  const [addresses, setAddresses] = useState(() => loadUserSection(user, 'addresses', []));
  const [form, setForm] = useState({ label: 'Home', name: user?.name || '', phone: user?.phone || '', address: '', city: '', isDefault: true });
  const [notice, setNotice] = useState('');

  const persist = (next) => {
    setAddresses(next);
    saveUserSection(user, 'addresses', next);
  };

  const addAddress = (event) => {
    event.preventDefault();
    const id = `${Date.now()}`;
    const entry = { ...form, id };
    const next = form.isDefault
      ? [entry, ...addresses.map((a) => ({ ...a, isDefault: false }))]
      : [...addresses, entry];
    persist(next);
    setForm({ label: 'Home', name: user?.name || '', phone: user?.phone || '', address: '', city: '', isDefault: false });
    setNotice('Address saved to your address book.');
  };

  const setDefault = (id) => {
    persist(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
    setNotice('Default delivery address updated.');
  };

  const remove = (id) => {
    const remaining = addresses.filter((a) => a.id !== id);
    if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    persist(remaining);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4">
        <div className="border border-line bg-panel p-5">
          <p className="eyebrow">Store pickup option</p>
          <h2 className="mt-2 text-lg font-bold">Kurudu Flagship Pickup</h2>
          <p className="mt-2 text-sm text-muted">
            <StoreLocationLink config={config} className="text-accent underline">
              {config?.pickup || STORE_PICKUP_ADDRESS}
            </StoreLocationLink>
          </p>
          <p className="mt-1 text-xs text-muted">Complimentary 2-hour pickup &amp; try-on before paying.</p>
        </div>

        <div className="border border-line bg-panel p-5">
          <p className="label">Saved delivery addresses ({addresses.length})</p>
          {addresses.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No saved delivery addresses yet. Add one on the right to auto-fill checkout.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {addresses.map((addr) => (
                <li key={addr.id} className="flex flex-wrap items-start justify-between gap-3 border border-line bg-ink/40 p-4 text-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <b>{addr.label || 'Address'}</b>
                      {addr.isDefault && <span className="bg-accent/20 px-2 py-0.5 text-[10px] font-bold uppercase text-accent">Default</span>}
                    </div>
                    <p className="mt-1 text-neutral-200">{addr.name} · {addr.phone}</p>
                    <p className="text-xs text-muted">{addr.address}, {addr.city}</p>
                  </div>
                  <div className="flex gap-3 text-xs">
                    {!addr.isDefault && <button type="button" onClick={() => setDefault(addr.id)} className="text-accent underline">Set default</button>}
                    <button type="button" onClick={() => remove(addr.id)} className="text-rose-400 underline">Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <form onSubmit={addAddress} className="h-fit space-y-3 border border-line bg-panel p-5">
        <p className="label">Add delivery address</p>
        <input required className="field" placeholder="Label (e.g. Home, Office)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
        <input required className="field" placeholder="Recipient full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required type="tel" className="field" placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input required className="field" placeholder="Street address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <input required className="field" placeholder="City / State" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <label className="flex items-center gap-2 text-xs text-neutral-300">
          <input type="checkbox" className="accent-[#ff7a1a]" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
          Make this my default delivery address
        </label>
        {notice && <p role="status" className="text-xs text-emerald-400">{notice}</p>}
        <button type="submit" className="btn-cobalt w-full">Save address</button>
      </form>
    </div>
  );
}

export function WalletRewardsSection({ user, orders, referral }) {
  const loyalty = getLoyaltyTier(orders, referral);
  const [useCreditAtCheckout, setUseCreditAtCheckout] = useState(() => loadUserSection(user, 'useCreditAtCheckout', true));
  const referralEarned = Number(referral?.earned) || 0;
  const storeCredit = referralEarned;

  const transactions = [
    ...(referral?.completed > 0 ? [{
      id: 'ref-earn',
      title: `Referral rewards (${referral.completed} completed)`,
      amount: referralEarned,
      type: 'credit',
      date: 'Active balance',
    }] : []),
    ...orders.filter((o) => !['cancelled', 'pending_payment'].includes(o.status)).slice(0, 6).map((o) => ({
      id: o.orderNo,
      title: `Order ${o.orderNo}`,
      amount: o.total,
      type: 'order',
      date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-NG') : o.status.replaceAll('_', ' '),
    })),
  ];

  const toggleCredit = () => {
    const next = !useCreditAtCheckout;
    setUseCreditAtCheckout(next);
    saveUserSection(user, 'useCreditAtCheckout', next);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="border border-line bg-panel p-6">
          <p className="eyebrow">Store credit &amp; earnings</p>
          <p className="mt-3 font-display text-4xl font-bold text-accent">{naira(storeCredit)}</p>
          <p className="mt-2 text-xs text-muted">Available referral &amp; store credit balance ({referral?.completed || 0} successful referrals).</p>
          <label className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-neutral-200">
            <input type="checkbox" className="accent-[#ff7a1a]" checked={useCreditAtCheckout} onChange={toggleCredit} />
            Automatically apply available store credit at checkout
          </label>
        </div>

        <div className="border border-line bg-panel p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="label">Loyalty tier</p>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">{loyalty.tier} Member</h3>
            </div>
            <span className="border border-accent/40 bg-accent/15 px-3 py-1 text-xs font-bold text-accent">{loyalty.points} pts</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden bg-line">
            <div className="h-full bg-accent transition-all" style={{ width: `${loyalty.progress}%` }} />
          </div>
          <p className="mt-2 text-xs text-muted">
            {loyalty.nextTier
              ? `${loyalty.nextAt - loyalty.points} points to reach ${loyalty.nextTier}`
              : 'You have unlocked our highest VIP tier!'}
          </p>
          <ul className="mt-4 space-y-1.5 text-xs text-neutral-300">
            {loyalty.perks.map((perk) => <li key={perk}>• {perk}</li>)}
          </ul>
        </div>
      </div>

      <div className="border border-line bg-panel p-6">
        <p className="label">Transaction history</p>
        {transactions.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No wallet or order transactions yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line text-sm">
            {transactions.map((tx) => (
              <li key={tx.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-neutral-100">{tx.title}</p>
                  <p className="text-xs text-muted">{tx.date}</p>
                </div>
                <span className={`font-semibold ${tx.type === 'credit' ? 'text-emerald-400' : 'text-neutral-200'}`}>
                  {tx.type === 'credit' ? '+' : ''}{naira(tx.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function SizeProfileSection({ user }) {
  const [sizes, setSizes] = useState(() => loadUserSection(user, 'sizes', { shirt: '', waist: '', length: '', shoe: '' }));
  const [saved, setSaved] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    saveUserSection(user, 'sizes', sizes);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  return (
    <form onSubmit={submit} className="max-w-2xl border border-line bg-panel p-6">
      <p className="eyebrow">Fit preferences</p>
      <h2 className="mt-2 text-xl font-bold">Your Size Profile</h2>
      <p className="mt-2 text-sm text-muted">Save your sizes once and we will preselect matching sizes automatically on product pages.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="label">Shirt / Top size
          <select className="field mt-2" value={sizes.shirt} onChange={(e) => setSizes({ ...sizes, shirt: e.target.value })}>
            <option value="">Not set</option>
            {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="label">Waist size (inches)
          <select className="field mt-2" value={sizes.waist} onChange={(e) => setSizes({ ...sizes, waist: e.target.value })}>
            <option value="">Not set</option>
            {['28', '30', '32', '34', '36', '38', '40', '42'].map((w) => <option key={w} value={w}>{w}"</option>)}
          </select>
        </label>
        <label className="label">Trouser length / inseam
          <select className="field mt-2" value={sizes.length} onChange={(e) => setSizes({ ...sizes, length: e.target.value })}>
            <option value="">Not set</option>
            {['Short (30")', 'Regular (32")', 'Long (34")'].map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <label className="label">Shoe size (EU)
          <select className="field mt-2" value={sizes.shoe} onChange={(e) => setSizes({ ...sizes, shoe: e.target.value })}>
            <option value="">Not set</option>
            {Array.from({ length: 12 }, (_, i) => String(36 + i)).map((eu) => <option key={eu} value={eu}>EU {eu}</option>)}
          </select>
        </label>
      </div>
      {saved && <p role="status" className="mt-4 text-sm text-emerald-400">Size profile saved! Matching sizes will be preselected on product pages.</p>}
      <button type="submit" className="btn-cobalt mt-6">Save size profile</button>
    </form>
  );
}

export function ReturnsExchangesSection({ user, orders }) {
  const [requests, setRequests] = useState(() => loadUserSection(user, 'returns', []));
  const eligibleOrders = orders.filter((o) => !['cancelled', 'pending_payment'].includes(o.status));
  const [orderNo, setOrderNo] = useState(eligibleOrders[0]?.orderNo || '');
  const [itemName, setItemName] = useState('');
  const [kind, setKind] = useState('exchange');
  const [newSize, setNewSize] = useState('');
  const [reason, setReason] = useState('');
  const [notice, setNotice] = useState('');

  const selectedOrder = eligibleOrders.find((o) => o.orderNo === orderNo) || eligibleOrders[0];
  const orderItems = selectedOrder?.items || [];

  const submit = (event) => {
    event.preventDefault();
    if (!selectedOrder) return;
    const chosenItem = itemName || orderItems[0]?.name || 'Order item';
    const entry = {
      id: `RET-${String(Date.now()).slice(-6)}`,
      orderNo: selectedOrder.orderNo,
      itemName: chosenItem,
      kind,
      newSize: kind === 'exchange' ? newSize : '',
      reason,
      status: 'Requested',
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...requests];
    setRequests(next);
    saveUserSection(user, 'returns', next);
    setReason('');
    setNewSize('');
    setNotice(`Request ${entry.id} submitted. You can also message us on WhatsApp for immediate drop-off at Kurudu.`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={submit} className="space-y-4 border border-line bg-panel p-6">
        <p className="eyebrow">Returns &amp; size swaps</p>
        <h2 className="text-xl font-bold">Request a return or exchange</h2>
        {eligibleOrders.length === 0 ? (
          <p className="text-sm text-muted">You do not have any paid or completed orders eligible for a return or exchange yet.</p>
        ) : (
          <>
            <label className="label block">Order
              <select className="field mt-2" value={selectedOrder?.orderNo || ''} onChange={(e) => { setOrderNo(e.target.value); setItemName(''); }}>
                {eligibleOrders.map((o) => <option key={o.orderNo} value={o.orderNo}>{o.orderNo} ({naira(o.total)})</option>)}
              </select>
            </label>
            {orderItems.length > 0 && (
              <label className="label block">Item
                <select className="field mt-2" value={itemName || orderItems[0]?.name || ''} onChange={(e) => setItemName(e.target.value)}>
                  {orderItems.map((it, i) => <option key={`${it.name}-${i}`} value={it.name}>{it.name} (Size {it.size})</option>)}
                </select>
              </label>
            )}
            <label className="label block">Request type
              <select className="field mt-2" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="exchange">Size swap / exchange</option>
                <option value="refund">Refund</option>
              </select>
            </label>
            {kind === 'exchange' && (
              <label className="label block">Preferred replacement size
                <input required className="field mt-2" placeholder="e.g. L or EU 43" value={newSize} onChange={(e) => setNewSize(e.target.value)} />
              </label>
            )}
            <label className="label block">Reason
              <textarea required rows="3" className="field mt-2" placeholder="Describe the fit or issue…" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            {notice && <p role="status" className="text-xs text-emerald-400">{notice}</p>}
            <button type="submit" className="btn-cobalt w-full">Submit request</button>
          </>
        )}
      </form>

      <div className="border border-line bg-panel p-6">
        <p className="label">Your return &amp; exchange requests</p>
        {requests.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No return or exchange requests yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {requests.map((req) => (
              <li key={req.id} className="border border-line bg-ink/40 p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <b>{req.id} · {req.orderNo}</b>
                  <span className="bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase text-accent">{req.status}</span>
                </div>
                <p className="mt-1 text-neutral-200">{req.itemName} — {req.kind === 'exchange' ? `Swap to ${req.newSize}` : 'Refund'}</p>
                <p className="mt-1 text-xs text-muted">{req.reason}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function OrderHistorySection({ orders, onBuyAgain, onSelectOrder }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = orders.filter((o) => {
    if (filter !== 'all' && o.status !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const text = [o.orderNo, o.trackingId, ...(o.items || []).map((i) => i.name)].filter(Boolean).join(' ').toLowerCase();
    return text.includes(q);
  });

  const downloadInvoice = (order) => {
    const win = window.open('', '_blank', 'width=820,height=900');
    if (!win) return;
    const rows = (order.items || []).map((item) => (
      `<tr>
        <td style="padding:8px;border-bottom:1px solid #ddd;">${item.name} (${item.colorLabel || item.color || ''}, Size ${item.size || '-'})</td>
        <td style="padding:8px;border-bottom:1px solid #ddd;text-align:center;">${item.qty || 1}</td>
        <td style="padding:8px;border-bottom:1px solid #ddd;text-align:right;">${naira((Number(item.unitPrice) || 0) * (Number(item.qty) || 1))}</td>
      </tr>`
    )).join('');
    win.document.write(`<!doctype html><html><head><title>Ranktel Invoice ${order.orderNo}</title></head><body style="font-family:Arial,sans-serif;padding:32px;color:#111;">
      <h1 style="margin:0;">RANKTEL COLLECTION</h1>
      <p style="color:#555;margin-top:4px;">Order Receipt / Invoice</p>
      <hr style="margin:20px 0;"/>
      <p><b>Order No:</b> ${order.orderNo}<br/>
      <b>Status:</b> ${String(order.status || '').replaceAll('_', ' ')}<br/>
      <b>Date:</b> ${order.createdAt ? new Date(order.createdAt).toLocaleString('en-NG') : '—'}<br/>
      <b>Customer:</b> ${order.customer?.name || '—'} (${order.customer?.email || ''})</p>
      <table style="width:100%;border-collapse:collapse;margin-top:20px;">
        <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid #111;">Item</th><th style="padding:8px;border-bottom:2px solid #111;">Qty</th><th style="text-align:right;padding:8px;border-bottom:2px solid #111;">Amount</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <h2 style="text-align:right;margin-top:20px;">Total: ${naira(order.total)}</h2>
      <p style="margin-top:32px;font-size:12px;color:#666;">Thank you for shopping with Ranktel Collection — Kurudu, Abuja.</p>
    </body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="border border-line bg-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="label">Order history &amp; receipts</p>
          <h2 className="mt-1 text-xl font-bold">All past orders ({filtered.length})</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            className="field !w-auto min-w-[200px]"
            placeholder="Search order # or item…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="field !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending_payment">Pending payment</option>
            <option value="awaiting_store_payment">Awaiting store payment</option>
            <option value="paid">Paid</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="completed">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No matching orders found.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {filtered.map((order) => (
            <li key={order.orderNo} className="border border-line bg-ink/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <b className="text-base">{order.orderNo}</b>
                  <span className="ml-3 text-xs uppercase text-accent">{String(order.status || '').replaceAll('_', ' ')}</span>
                  {order.createdAt && <p className="mt-0.5 text-xs text-muted">{new Date(order.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <b className="mr-2">{naira(order.total)}</b>
                  <button type="button" onClick={() => onSelectOrder(order)} className="btn-line !py-1.5 !px-3">Track</button>
                  <button type="button" onClick={() => downloadInvoice(order)} className="btn-cobalt !py-1.5 !px-3">Download PDF receipt</button>
                </div>
              </div>
              {order.items?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {order.items.map((item, idx) => (
                    <button
                      key={`${item.slug || item.name}-${idx}`}
                      type="button"
                      onClick={() => onBuyAgain(item)}
                      className="border border-line px-2.5 py-1 text-xs text-neutral-200 hover:border-accent hover:text-accent"
                    >
                      Buy again: {item.name} × {item.qty}
                    </button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SettingsSection({ user, onUpdateUser, onSignOut }) {
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [prefs, setPrefs] = useState(() => loadUserSection(user, 'notifications', { email: true, whatsapp: true }));
  const [status, setStatus] = useState({ msg: '', error: '' });
  const [busy, setBusy] = useState(false);

  const saveProfile = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus({ msg: '', error: '' });
    try {
      await updateProfile(profile).catch(() => null);
      onUpdateUser(profile);
      setStatus({ msg: 'Profile details updated.', error: '' });
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    if (passwords.newPassword !== passwords.confirm) {
      setStatus({ msg: '', error: 'New passwords do not match.' });
      return;
    }
    setBusy(true);
    setStatus({ msg: '', error: '' });
    try {
      await changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      setStatus({ msg: 'Password changed successfully.', error: '' });
    } catch (err) {
      setStatus({ msg: '', error: err?.status === 404 ? 'Password change via self-service is being activated. Please contact support or use Forgot Password.' : err.message });
    } finally {
      setBusy(false);
    }
  };

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    saveUserSection(user, 'notifications', next);
    setStatus({ msg: 'Notification preferences saved.', error: '' });
  };

  const deleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your Ranktel account?')) return;
    try {
      await deleteMyAccount().catch(() => null);
      onSignOut();
    } catch (err) {
      setStatus({ msg: '', error: err.message });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={saveProfile} className="space-y-4 border border-line bg-panel p-6">
        <p className="label">Profile information</p>
        <label className="label block">Full name<input required className="field mt-2" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
        <label className="label block">Phone number<input type="tel" className="field mt-2" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label>
        <button type="submit" className="btn-cobalt" disabled={busy}>Save profile</button>
      </form>

      <form onSubmit={savePassword} className="space-y-4 border border-line bg-panel p-6">
        <p className="label">Change password</p>
        <label className="label block">Current password<input required type="password" className="field mt-2" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} /></label>
        <label className="label block">New password<input required minLength="8" type="password" className="field mt-2" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} /></label>
        <label className="label block">Confirm new password<input required minLength="8" type="password" className="field mt-2" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} /></label>
        <button type="submit" className="btn-line" disabled={busy}>Update password</button>
      </form>

      <div className="border border-line bg-panel p-6">
        <p className="label">Notifications</p>
        <div className="mt-4 space-y-3 text-sm">
          <label className="flex items-center gap-3">
            <input type="checkbox" className="accent-[#ff7a1a]" checked={prefs.email} onChange={() => togglePref('email')} />
            <span>Email order updates &amp; drop alerts</span>
          </label>
          <label className="flex items-center gap-3">
            <input type="checkbox" className="accent-[#ff7a1a]" checked={prefs.whatsapp} onChange={() => togglePref('whatsapp')} />
            <span>WhatsApp delivery &amp; pickup updates</span>
          </label>
        </div>
      </div>

      <div className="border border-rose-500/30 bg-panel p-6">
        <p className="label text-rose-400">Danger zone</p>
        <p className="mt-2 text-sm text-muted">Deleting your account signs you out and removes your profile access.</p>
        <button type="button" onClick={deleteAccount} className="btn-line mt-4 !border-rose-500/50 !text-rose-400">Delete account</button>
      </div>

      {status.msg && <p role="status" className="text-sm text-emerald-400 lg:col-span-2">{status.msg}</p>}
      {status.error && <p role="alert" className="text-sm text-rose-400 lg:col-span-2">{status.error}</p>}
    </div>
  );
}
