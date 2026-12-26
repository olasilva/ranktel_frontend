const STORAGE_PREFIX = 'ranktel-account-';
const RECENT_KEY = 'ranktel-recently-viewed';

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

export function getUserStorageKey(user, section) {
  const id = String(user?.email || user?.id || 'guest').toLowerCase();
  return `${STORAGE_PREFIX}${id}:${section}`;
}

export function loadUserSection(user, section, fallback) {
  return safeRead(getUserStorageKey(user, section), fallback);
}

export function saveUserSection(user, section, value) {
  safeWrite(getUserStorageKey(user, section), value);
}

export function getRecentlyViewed() {
  return safeRead(RECENT_KEY, []);
}

export function recordRecentlyViewed(product) {
  if (!product?.slug) return;
  const entry = {
    slug: product.slug,
    name: product.name,
    price: product.price,
    compareAt: product.compareAt || null,
    img: product.images?.[0] || product.img || '',
    category: product.category || '',
  };
  const current = getRecentlyViewed().filter((item) => item.slug !== entry.slug);
  safeWrite(RECENT_KEY, [entry, ...current].slice(0, 8));
}

export function getLoyaltyTier(orders = [], referral = null) {
  const paidOrders = orders.filter((o) => !['pending_payment', 'awaiting_store_payment', 'cancelled'].includes(o.status));
  const totalSpend = paidOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const points = paidOrders.length * 100 + (Number(referral?.completed) || 0) * 150 + Math.floor(totalSpend / 10000) * 10;

  if (points >= 1000) {
    return {
      tier: 'Gold',
      points,
      nextTier: null,
      nextAt: 1000,
      progress: 100,
      perks: ['Free delivery on all orders', 'Priority Kurudu VIP fitting', 'Early access to limited drops'],
    };
  }
  if (points >= 400) {
    return {
      tier: 'Silver',
      points,
      nextTier: 'Gold',
      nextAt: 1000,
      progress: Math.min(100, Math.round(((points - 400) / 600) * 100)),
      perks: ['Extended 72-hr store hold', 'Birthday promo reward', 'Free delivery over ₦100,000'],
    };
  }
  return {
    tier: 'Bronze',
    points,
    nextTier: 'Silver',
    nextAt: 400,
    progress: Math.min(100, Math.round((points / 400) * 100)),
    perks: ['48-hr store hold guarantee', 'Earn ₦1,500+ per referral', 'Member-only seasonal updates'],
  };
}

export function computePickupPin(order) {
  if (order?.pickupCode) return String(order.pickupCode).toUpperCase();
  const seed = String(order?.trackingId || order?.orderNo || 'RANKTEL');
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900000;
  }
  return String(100000 + hash);
}
