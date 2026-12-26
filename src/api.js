const TOKEN_KEY = 'ranktel-auth-token';
export const STORE_PICKUP_ADDRESS = 'Shop 12, Muneerat Plaza, Nyanya-Karshi Road, Kurudu';
export const STORE_PICKUP_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE_PICKUP_ADDRESS)}`;

async function req(path, opts) {
  const token = localStorage.getItem(TOKEN_KEY);
  const rawBody = (typeof FormData !== 'undefined' && opts?.body instanceof FormData)
    || (typeof Blob !== 'undefined' && opts?.body instanceof Blob);
  const headers = {
    ...(opts?.body && !rawBody ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opts?.headers,
  };
  const res = await fetch(`/api${path}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.error || data.message || `Request failed for /api${path}.`;
    const error = new Error(`${message} (HTTP ${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

const post = (path, body) => req(path, { method: 'POST', body: JSON.stringify(body) });
const adminReq = (path, opts = {}) => req(path, opts);
const adminPost = (path, body) => adminReq(path, { method: 'POST', body: JSON.stringify(body) });
export const getConfig = async () => {
  const config = await req('/config');
  return { ...config, pickup: STORE_PICKUP_ADDRESS, pickupMapUrl: STORE_PICKUP_MAP_URL };
};
export const getHome = (opts) => req('/home', opts);
export const getUpdates = () => req('/updates');
export const getCatalog = (params, opts) => req(`/catalog?${new URLSearchParams(params)}`, opts);
export const getProduct = (slug) => req(`/products/${encodeURIComponent(slug)}`);
export const validatePromo = (code, items) => post('/promo/validate', { code, items });
export const createOrder = (body) => post('/orders', body);
export const verifyPayment = (ref) => req(`/orders/verify/${encodeURIComponent(ref)}`);
export const getMyOrders = () => req('/orders/mine');
export const getReferral = () => req('/referrals');
export const sendReview = (body) => post('/reviews', body);
export const subscribe = (email) => post('/newsletter', { email });
export const register = (body) => post('/auth/register', body);
export const login = (body) => post('/auth/login', body);
export const requestPasswordReset = (email) => post('/auth/forgot-password', { email });
export const getMe = () => req('/auth/me');
export const authTokenKey = TOKEN_KEY;
export const getAdminProducts = () => adminReq('/admin/products');
export const createAdminProduct = (body) => adminPost('/admin/products', body);
export const getAdminUpdates = () => adminReq('/admin/updates');
export const createAdminUpdate = (body) => adminPost('/admin/updates', body);
export const updateAdminUpdate = (id, body) => adminReq(`/admin/updates/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) });
export const deleteAdminUpdate = (id) => adminReq(`/admin/updates/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const uploadAdminImage = (file) => {
  const body = new FormData();
  body.append('image', file, file.name);
  return adminReq('/admin/uploads', { method: 'POST', body });
};
export const getAdminOrders = () => adminReq('/admin/orders');
export const updateAdminProduct = (slug, body) => adminReq(`/admin/products/${encodeURIComponent(slug)}`, { method: 'PATCH', body: JSON.stringify(body) });
export const deleteAdminProduct = (slug) => adminReq(`/admin/products/${encodeURIComponent(slug)}`, { method: 'DELETE' });
export const updateAdminOrderStatus = (orderNo, update) => adminPost(`/admin/orders/${encodeURIComponent(orderNo)}/status`, update);
export const confirmStorePayment = (orderNo) => adminPost(`/admin/orders/${encodeURIComponent(orderNo)}/confirm`, {});
export const verifyAdminOrderPayment = (orderNo) => adminReq(`/orders/verify/${encodeURIComponent(orderNo)}`);
export const sendAdminMessage = (body) => adminPost('/admin/outreach', body);
