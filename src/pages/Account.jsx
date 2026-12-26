import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useCart, useWishlist } from '../CartContext.jsx';
import { cancelOrder, createOrder, getMyOrders, getProduct, getReferral, payOrder } from '../api.js';
import { getLoyaltyTier, getRecentlyViewed, loadUserSection, saveUserSection } from '../accountStorage.js';
import { naira } from '../format.js';
import Loader from '../components/Loader.jsx';
import Photo from '../components/Photo.jsx';
import Seo from '../components/Seo.jsx';
import OrderTracker from '../components/OrderTracker.jsx';
import {
  AddressBookSection,
  OrderHistorySection,
  ReturnsExchangesSection,
  SettingsSection,
  SizeProfileSection,
  WalletRewardsSection,
} from '../components/AccountSections.jsx';

const TRACKING_REFRESH_MS = 30000;
const ACCOUNT_TABS = [
  ['overview', 'Overview'],
  ['addresses', 'Address book'],
  ['wallet', 'Wallet & rewards'],
  ['sizes', 'Size profile'],
  ['returns', 'Returns & exchanges'],
  ['history', 'Order history & receipts'],
  ['settings', 'Settings'],
];

const statusLabel = (status) => String(status || '').replaceAll('_', ' ');

export default function Account() {
  const { user, signOut, updateUser } = useAuth();
  const cart = useCart();
  const wishlist = useWishlist();
  const { config, openBag } = useOutletContext();
  const [tab, setTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [referral, setReferral] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [payBusyOrder, setPayBusyOrder] = useState('');
  const [cancelBusyOrder, setCancelBusyOrder] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [recentItems] = useState(() => getRecentlyViewed());
  const [alerts, setAlerts] = useState([]);

  const updateOrders = useCallback(async () => {
    const orderData = await getMyOrders();
    const list = Array.isArray(orderData?.orders) ? orderData.orders : [];
    setOrders(list);
    setSelectedOrder((current) => list.find((order) => order.orderNo === current?.orderNo) || list[0] || null);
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

  useEffect(() => {
    if (!wishlist.slugs.length) {
      setAlerts([]);
      return undefined;
    }
    let active = true;
    const prevSnapshots = loadUserSection(user, 'wishlistSnapshots', {});
    Promise.allSettled(wishlist.slugs.slice(0, 6).map((slug) => getProduct(slug)))
      .then((results) => {
        if (!active) return;
        const nextSnapshots = { ...prevSnapshots };
        const foundAlerts = [];
        results.forEach((res) => {
          if (res.status !== 'fulfilled' || !res.value?.product) return;
          const p = res.value.product;
          const inStock = (p.sizes || []).some((s) => s.stock > 0);
          const prev = prevSnapshots[p.slug];
          if (p.compareAt && p.compareAt > p.price) {
            foundAlerts.push({ slug: p.slug, name: p.name, type: 'Price drop', detail: `Now ${naira(p.price)} (was ${naira(p.compareAt)})` });
          } else if (prev && prev.price && p.price < prev.price) {
            foundAlerts.push({ slug: p.slug, name: p.name, type: 'Price drop', detail: `Dropped from ${naira(prev.price)} to ${naira(p.price)}` });
          }
          if (prev && prev.inStock === false && inStock) {
            foundAlerts.push({ slug: p.slug, name: p.name, type: 'Back in stock', detail: 'Sizes available now' });
          }
          nextSnapshots[p.slug] = { price: p.price, inStock };
        });
        saveUserSection(user, 'wishlistSnapshots', nextSnapshots);
        setAlerts(foundAlerts);
      });
    return () => { active = false; };
  }, [wishlist.slugs, user]);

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

  const handlePayNow = async (order) => {
    if (order.authorizationUrl) {
      window.location.href = order.authorizationUrl;
      return;
    }
    setPayBusyOrder(order.orderNo);
    setError('');
    setNotice('');
    try {
      const res = await payOrder(order.orderNo);
      if (res?.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      await updateOrders();
      setNotice(`Payment initialized for ${order.orderNo}.`);
    } catch (err) {
      if (err?.status === 404 && Array.isArray(order.items) && order.items.length > 0) {
        try {
          const recreated = await createOrder({
            items: order.items.map((it) => ({ slug: it.slug, color: it.color, size: it.size, qty: it.qty || 1 })),
            customer: order.customer || { name: user?.name || 'Customer', email: user?.email || '', phone: user?.phone || '' },
            delivery: order.delivery || 'pickup',
            payment: 'paystack',
          });
          if (recreated?.authorizationUrl) {
            window.location.href = recreated.authorizationUrl;
            return;
          }
        } catch (retryErr) {
          setError(retryErr.message || 'Could not start Paystack payment.');
          return;
        }
      }
      setError(err.message || 'Could not start Paystack payment.');
    } finally {
      setPayBusyOrder('');
    }
  };

  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Cancel order ${order.orderNo}?`)) return;
    setCancelBusyOrder(order.orderNo);
    setError('');
    setNotice('');
    try {
      await cancelOrder(order.orderNo);
      await updateOrders();
      setNotice(`Order ${order.orderNo} has been cancelled.`);
    } catch (err) {
      setError(err?.status === 404 ? 'Self-service cancellation is being activated. Please message support on WhatsApp with your order number.' : err.message);
    } finally {
      setCancelBusyOrder('');
    }
  };

  const handleBuyAgain = async (item) => {
    try {
      let img = item.img || '';
      let price = Number(item.unitPrice || item.price) || 0;
      if ((!img || !price) && item.slug) {
        const res = await getProduct(item.slug).catch(() => null);
        if (res?.product) {
          img = img || res.product.images?.[0] || '';
          price = price || res.product.price || 0;
        }
      }
      cart.add({
        slug: item.slug,
        name: item.name,
        price,
        color: item.color || 'black',
        colorLabel: item.colorLabel || item.color || 'Standard',
        size: item.size || 'M',
        sizeLabel: item.sizeLabel || 'Size',
        img,
      });
      openBag?.();
    } catch (err) {
      setError(err?.message || 'Could not add item to bag.');
    }
  };

  const loyalty = getLoyaltyTier(orders, referral);
  const referralCode = referral?.code || '';
  const referralShareText = encodeURIComponent(
    `Shop Ranktel Collection with my referral code ${referralCode}: ${window.location.origin}/?ref=${encodeURIComponent(referralCode)}`,
  );

  return (
    <main className="wrap min-h-[calc(100vh-10rem)] py-12 sm:py-16">
      <Seo title="My Account & Orders | Ranktel Collection" description="View and track your Ranktel Collection orders." path="/account" noindex />
      <p className="eyebrow">Your Ranktel</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="display text-4xl sm:text-5xl">Account</h1>
            <span className="border border-accent/40 bg-accent/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-accent">
              {loyalty.tier} Tier
            </span>
          </div>
          <p className="mt-3 text-sm text-muted">{user?.name ? `${user.name} · ` : ''}{user?.email}</p>
        </div>
        <div className="flex gap-2">
          <Link className="btn-line" to="/favorites">Favorites ({wishlist.slugs.length})</Link>
          <button className="btn-line" onClick={signOut}>Sign out</button>
        </div>
      </div>

      <nav className="mt-8 flex gap-2 overflow-x-auto border-b border-line pb-3" aria-label="Account sections">
        {ACCOUNT_TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-current={tab === key ? 'page' : undefined}
            onClick={() => setTab(key)}
            className={`shrink-0 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] ${tab === key ? '!border-cobalt !bg-cobalt text-white' : 'text-neutral-300 hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </nav>

      {notice && <p role="status" className="mt-6 text-sm text-emerald-400">{notice}</p>}
      {error && <p role="alert" className="mt-6 text-sm text-rose-400">{error}</p>}

      {tab === 'overview' && (
        <>
          <section className="mt-8 grid gap-4 lg:grid-cols-[1.45fr_1fr]">
            <div className="border border-line bg-panel p-6">
              <p className="label">Orders &amp; tracking</p>
              <h2 className="mt-3 text-xl font-bold">Your orders</h2>
              {loading ? <Loader label="Loading your orders…" className="mt-5" /> : orders.length === 0 ? <p className="mt-2 text-sm text-muted">Your order history will appear here as you shop.</p> : (
                <>
                  <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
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
                  {selectedOrder && (
                    <OrderTracker
                      order={selectedOrder}
                      config={config}
                      onPayNow={handlePayNow}
                      onCancelOrder={handleCancelOrder}
                      payBusy={payBusyOrder === selectedOrder.orderNo}
                      cancelBusy={cancelBusyOrder === selectedOrder.orderNo}
                      onBuyAgain={handleBuyAgain}
                      userName={user?.name}
                    />
                  )}
                  {hasActiveOrders && <p className="mt-3 text-xs text-muted">Tracking refreshes automatically every 30 seconds while your order is active.</p>}
                </>
              )}
              {!loading && <button className="mt-5 text-xs text-accent underline disabled:opacity-50" disabled={refreshing} onClick={refresh}>{refreshing ? 'Refreshing…' : 'Refresh tracking'}</button>}
              <Link className="mt-5 inline-block text-sm text-accent hover:underline" to="/">Continue shopping →</Link>
            </div>

            <div className="space-y-4">
              <div className="border border-line bg-panel p-6">
                <p className="label">Refer &amp; earn</p>
                <h2 className="mt-3 text-xl font-bold">Share Ranktel</h2>
                <p className="mt-2 text-sm text-muted">Share your referral code with a friend. Rewards are credited when their first order is paid.</p>
                <div className="mt-4 flex items-center justify-between gap-2 border border-line bg-panel2 p-3">
                  <code className="truncate text-accent">{referralCode || 'Loading…'}</code>
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      className="text-xs underline"
                      onClick={() => {
                        navigator.clipboard?.writeText(referralCode);
                        setCopiedCode(true);
                        window.setTimeout(() => setCopiedCode(false), 2000);
                      }}
                    >
                      {copiedCode ? 'Copied!' : 'Copy'}
                    </button>
                    {referralCode && (
                      <a
                        href={`https://wa.me/?text=${referralShareText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-emerald-400 underline"
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted">{referral?.completed || 0} successful referrals · {naira(referral?.earned || 0)} earned</p>
              </div>

              <div className="border border-line bg-panel p-6">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="label">Loyalty rewards</p>
                    <h2 className="mt-1 text-lg font-bold">{loyalty.tier} Tier</h2>
                  </div>
                  <button type="button" onClick={() => setTab('wallet')} className="text-xs text-accent underline">View wallet</button>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden bg-line">
                  <div className="h-full bg-accent" style={{ width: `${loyalty.progress}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {loyalty.nextTier ? `${loyalty.nextAt - loyalty.points} pts to ${loyalty.nextTier}` : 'Top VIP tier unlocked'}
                </p>
              </div>

              <div className="border border-line bg-panel p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="label">Favorites alerts</p>
                  <Link to="/favorites" className="text-xs text-accent underline">View all</Link>
                </div>
                {alerts.length === 0 ? (
                  <p className="mt-3 text-xs text-muted">
                    {wishlist.slugs.length
                      ? 'We are watching your favorited pieces for back-in-stock and price drops.'
                      : 'Save items to your wishlist to get back-in-stock and price-drop alerts here.'}
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2 text-xs">
                    {alerts.map((al) => (
                      <li key={`${al.slug}-${al.type}`} className="border border-line bg-ink/40 p-2.5">
                        <span className="font-bold uppercase text-accent">{al.type}: </span>
                        <Link to={`/product/${al.slug}`} className="font-semibold text-white underline">{al.name}</Link>
                        <p className="mt-0.5 text-muted">{al.detail}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {recentItems.length > 0 && (
            <section className="mt-10 border border-line bg-panel p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="label">Continue browsing</p>
                  <h2 className="mt-1 text-xl font-bold">Recently viewed</h2>
                </div>
                <Link to="/clothing" className="text-xs text-accent underline">Shop more →</Link>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {recentItems.slice(0, 4).map((item) => (
                  <Link key={item.slug} to={`/product/${item.slug}`} className="group border border-line bg-ink/40 p-2.5 transition hover:border-accent">
                    <Photo img={item.img} alt={item.name} className="aspect-[4/5]" light />
                    <p className="mt-2 truncate font-display text-xs font-medium uppercase group-hover:text-accent">{item.name}</p>
                    <p className="mt-1 text-xs font-bold text-white">{naira(item.price)}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {tab === 'addresses' && <div className="mt-8"><AddressBookSection user={user} config={config} /></div>}
      {tab === 'wallet' && <div className="mt-8"><WalletRewardsSection user={user} orders={orders} referral={referral} /></div>}
      {tab === 'sizes' && <div className="mt-8"><SizeProfileSection user={user} /></div>}
      {tab === 'returns' && <div className="mt-8"><ReturnsExchangesSection user={user} orders={orders} /></div>}
      {tab === 'history' && (
        <div className="mt-8">
          <OrderHistorySection
            orders={orders}
            onBuyAgain={handleBuyAgain}
            onSelectOrder={(order) => {
              setSelectedOrder(order);
              setTab('overview');
            }}
          />
        </div>
      )}
      {tab === 'settings' && <div className="mt-8"><SettingsSection user={user} onUpdateUser={updateUser} onSignOut={signOut} /></div>}
    </main>
  );
}
