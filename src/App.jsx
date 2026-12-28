import { useEffect, useState } from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import Seo from './components/Seo.jsx';
import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import Collection from './pages/Collection.jsx';
import Product from './pages/Product.jsx';
import Auth from './pages/Auth.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import Account from './pages/Account.jsx';
import Admin from './pages/admin/Admin.jsx';
import Bag from './pages/Bag.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderConfirmed from './pages/OrderConfirmed.jsx';
import Favorites from './pages/Favorites.jsx';
import NewArrivals from './pages/NewArrivals.jsx';
import FAQ from './pages/FAQ.jsx';
import OurStores from './pages/OurStores.jsx';
import ContactUs from './pages/ContactUs.jsx';
import RefundPolicy from './pages/RefundPolicy.jsx';
import ReturnsExchanges from './pages/ReturnsExchanges.jsx';
import PrivacyPolicy from './pages/PrivacyPolicy.jsx';
import TermsOfService from './pages/TermsOfService.jsx';
import { useAuth } from './AuthContext.jsx';
import Loader from './components/Loader.jsx';

const NotFound = () => (
  <div className="wrap py-32 text-center">
    <Seo
      title="Page Not Found | Ranktel Collection"
      description="The page you requested could not be found on Ranktel Collection."
      path="/404"
      noindex
    />
    <h1 className="display text-3xl">Page not found</h1>
    <Link to="/" className="btn-cobalt mt-6">Back to home</Link>
  </div>
);
const AccountGate = () => {
  const { user, sessionReady } = useAuth();
  if (user) return <Account />;
  if (!sessionReady) return <Loader label="Checking session…" className="wrap justify-center py-40" />;
  return <Auth />;
};

function shouldShowInitialSplash() {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator?.userAgent || '';
  if (/bot|crawl|spider|lighthouse|pagespeed|gtmetrix|headless|slurp|bingpreview|facebookexternalhit|whatsapp|twitterbot/i.test(ua)) {
    return false;
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  try {
    if (window.sessionStorage?.getItem('ranktel-splash-seen') === '1') return false;
    window.sessionStorage?.setItem('ranktel-splash-seen', '1');
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return true;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(shouldShowInitialSplash);

  useEffect(() => {
    if (!showSplash) return undefined;
    const timer = window.setTimeout(() => setShowSplash(false), 650);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          {['clothing', 'shoes', 'bags', 'accessories', 'sale'].map((c) => <Route key={c} path={c} element={<Collection key={c} category={c} />} />)}
          <Route path="product/chunky-white-monolith" element={<Navigate to="/shoes" replace />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="new-arrivals" element={<NewArrivals />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="faqs" element={<Navigate to="/faq" replace />} />
          <Route path="our-stores" element={<OurStores />} />
          <Route path="contact-us" element={<ContactUs />} />
          <Route path="refund-policy" element={<RefundPolicy />} />
          <Route path="returns-exchanges" element={<ReturnsExchanges />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="terms-of-service" element={<TermsOfService />} />
          <Route path="bag" element={<Bag />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-confirmed" element={<OrderConfirmed />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="account/wishlists" element={<Favorites />} />
          <Route path="account" element={<AccountGate />} />
          <Route path="account/profile" element={<AccountGate />} />
          <Route path="account/create" element={<Auth create />} />
          <Route path="login" element={<Navigate to="/account" replace />} />
          <Route path="signin" element={<Navigate to="/account" replace />} />
          <Route path="register" element={<Navigate to="/account/create" replace />} />
          <Route path="account/forgot-password" element={<ForgotPassword />} />
          <Route path="forgot-password" element={<Navigate to="/account/forgot-password" replace />} />
          <Route path="admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      {showSplash && (
        <div className="site-splash" role="status" aria-label="Loading Ranktel">
          <img src="/images/logo.png" alt="Ranktel" className="site-splash__logo" />
          <div className="site-splash__track" aria-hidden="true"><span /></div>
          <span className="sr-only">Loading Ranktel</span>
        </div>
      )}
    </>
  );
}
