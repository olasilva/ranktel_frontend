import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import { getConfig, verifyPayment } from './api.js';
import { useCart } from './CartContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import BagDrawer from './components/BagDrawer.jsx';
import SearchModal from './components/SearchModal.jsx';
import ServiceRatingPopup from './components/ServiceRatingPopup.jsx';

export default function Layout() {
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [config, setConfig] = useState(null);
  const [configError, setConfigError] = useState('');
  const [notice, setNotice] = useState(null);
  const [ratedOrderNo, setRatedOrderNo] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const lenisRef = useRef(null);
  const cart = useCart();

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;
    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);
    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      if (lenisRef.current === lenis) lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (bagOpen || searchOpen) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [bagOpen, searchOpen]);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('checkout') !== '1') return;
    window.history.replaceState({}, '', window.location.pathname);
    setBagOpen(true);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    getConfig()
      .then((result) => { if (active) setConfig(result); })
      .catch((error) => { if (active) setConfigError(error.message); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  // Returning from Paystack: confirm the payment with the server.
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('reference');
    if (!ref) return;
    window.history.replaceState({}, '', window.location.pathname);
    verifyPayment(ref)
      .then((r) => {
        if (r.status === 'paid') {
          cart.clear();
          setNotice({ ok: true, text: `Payment received. Order ${r.orderNo} is confirmed${r.trackingId ? ` (tracking ${r.trackingId})` : ''}.` });
          setRatedOrderNo(r.orderNo || 'Order');
          navigate('/order-confirmed', { state: { order: r, justPaid: true }, replace: true });
        }
        else {
          setNotice({ ok: false, text: `Payment pending — Order ${r.orderNo} is not paid yet. Your bag is still saved.` });
          navigate('/order-confirmed', { state: { order: r }, replace: true });
        }
      })
      .catch((e) => setNotice({ ok: false, text: e.message }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Header onBag={() => setBagOpen(true)} onSearch={() => setSearchOpen(true)} />
      {notice && (
        <div role="status" className={`${notice.ok ? 'bg-emerald-700' : 'bg-rose-700'} px-5 py-3 text-center text-sm`}>
          {notice.text} <button className="ml-3 underline" onClick={() => setNotice(null)}>Dismiss</button>
        </div>
      )}
      <div key={pathname} className="page-enter drop-load">
        <Outlet context={{ openBag: () => setBagOpen(true), config, configError }} />
      </div>
      <Footer config={config} />
      <BagDrawer open={bagOpen} onClose={() => setBagOpen(false)} config={config} configError={configError} />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ServiceRatingPopup open={Boolean(ratedOrderNo)} onClose={() => setRatedOrderNo('')} orderNo={ratedOrderNo} />
    </>
  );
}
