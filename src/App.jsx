import { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import Collection from './pages/Collection.jsx';
import Product from './pages/Product.jsx';
import Auth from './pages/Auth.jsx';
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

const NotFound = () => (
  <div className="wrap py-32 text-center"><h1 className="display text-3xl">Page not found</h1><Link to="/" className="btn-cobalt mt-6">Back to home</Link></div>
);
const AccountGate = () => {
  const { user } = useAuth();
  return user ? <Account /> : <Auth />;
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          {['clothing', 'shoes', 'bags', 'accessories', 'sale'].map((c) => <Route key={c} path={c} element={<Collection key={c} category={c} />} />)}
          <Route path="product/:slug" element={<Product />} />
          <Route path="new-arrivals" element={<NewArrivals />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="faqs" element={<FAQ />} />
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
