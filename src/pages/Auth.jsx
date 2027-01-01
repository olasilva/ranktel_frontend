import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { sendEmailCode } from '../api.js';
import StoreLocationLink from '../components/StoreLocationLink.jsx';
import Seo from '../components/Seo.jsx';
import { Close } from '../components/Icons.jsx';

function isCredentialError(error) {
  if (!error) return false;
  if ([400, 401, 403, 404].includes(error.status)) return true;
  return /incorrect|invalid|password|email|not found|credentials|unauthorized/i.test(error.message || '');
}

export default function Auth({ create = false }) {
  const { config } = useOutletContext();
  const { user, signIn, signUp, signInWithEmailCode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [authMode, setAuthMode] = useState('otp'); // 'otp' | 'password'
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', terms: false });
  const [state, setState] = useState({ busy: false, error: '', notice: '' });
  const [authPopup, setAuthPopup] = useState(false);

  useEffect(() => {
    if (!authPopup) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setAuthPopup(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authPopup]);

  useEffect(() => {
    if (!otpSent || secondsLeft <= 0) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpSent, secondsLeft]);

  useEffect(() => {
    setOtpSent(false);
    setOtpCode('');
    setSecondsLeft(0);
    setState({ busy: false, error: '', notice: '' });
  }, [create, authMode]);

  if (user) return <Navigate to={location.state?.from || '/account'} replace />;
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value });

  async function requestCode(event) {
    event?.preventDefault();
    if (create && !form.terms) {
      setState({ busy: false, error: 'Please accept the client terms to continue.', notice: '' });
      return;
    }
    setState({ busy: true, error: '', notice: '' });
    try {
      const res = await sendEmailCode({
        email: form.email.trim(),
        mode: create ? 'signup' : 'signin',
        ...(create ? { name: form.name.trim(), phone: form.phone.trim() } : {}),
      });
      setOtpSent(true);
      setOtpCode('');
      setSecondsLeft(res?.expiresInSeconds || 60);
      setState({
        busy: false,
        error: '',
        notice: res?.message || `Verification code sent to ${form.email.trim()}. Expires in 1 minute.`,
      });
    } catch (error) {
      setState({ busy: false, error: error.message, notice: '' });
    }
  }

  async function submitOtpVerify(event) {
    event.preventDefault();
    if (secondsLeft <= 0) {
      setState({ busy: false, error: 'Verification code expired. Please request a new code.', notice: '' });
      return;
    }
    setState({ busy: true, error: '', notice: '' });
    try {
      await signInWithEmailCode({
        email: form.email.trim(),
        code: otpCode.trim(),
        mode: create ? 'signup' : 'signin',
      });
      navigate(location.state?.from || '/account', { replace: true });
    } catch (error) {
      setState({ busy: false, error: error.message, notice: '' });
    }
  }

  async function submitPassword(event) {
    event.preventDefault();
    setState({ busy: true, error: '', notice: '' });
    setAuthPopup(false);
    try {
      if (create) {
        if (form.password !== form.confirmPassword) throw new Error('Passwords do not match.');
        if (!form.terms) throw new Error('Please accept the client terms to continue.');
        await signUp({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      } else {
        await signIn({ email: form.email, password: form.password });
      }
      navigate(location.state?.from || '/account', { replace: true });
    } catch (error) {
      if (!create && isCredentialError(error)) {
        setState({ busy: false, error: '', notice: '' });
        setAuthPopup(true);
      } else {
        setState({ busy: false, error: error.message, notice: '' });
      }
    }
  }

  const timerMinutes = Math.floor(secondsLeft / 60);
  const timerSeconds = secondsLeft % 60;
  const formattedTimer = `${timerMinutes}:${String(timerSeconds).padStart(2, '0')}`;

  return (
    <main className="wrap grid min-h-[calc(100vh-10rem)] items-center py-12">
      <Seo
        title={create ? 'Create Account | Ranktel Collection' : 'Sign In | Ranktel Collection'}
        description="Access your Ranktel Collection account and orders."
        path={create ? '/account/create' : '/account'}
        noindex
      />
      <div className="mx-auto w-full max-w-2xl border border-line bg-panel p-6 sm:p-12">
        <p className="eyebrow">{create ? 'Client enrollment // Drop 04 access' : 'Atelier access // Client portal'}</p>
        <h1 className="display mt-4 text-4xl sm:text-5xl">{create ? 'Create your Ranktel account' : <>Welcome back to<br />the vault</>}</h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{create ? 'Create a client profile for reserved silhouettes, fitting schedules, and private drop allocations.' : <>Sign in to access reserved silhouettes, <StoreLocationLink config={config} className="underline hover:text-white">Kurudu studio</StoreLocationLink> fitting schedules, and private drop allocations.</>}</p>
        {location.state?.notice && (
          <p role="status" className="mt-6 border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
            {location.state.notice}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2" role="tablist" aria-label="Authentication method">
          <button
            type="button"
            role="tab"
            aria-selected={authMode === 'otp'}
            onClick={() => setAuthMode('otp')}
            className={`py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] ${authMode === 'otp' ? '!border-cobalt !bg-cobalt text-white' : 'text-neutral-300 hover:text-white'}`}
          >
            {create ? 'Sign up with email' : 'Sign in with email'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authMode === 'password'}
            onClick={() => setAuthMode('password')}
            className={`py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] ${authMode === 'password' ? '!border-cobalt !bg-cobalt text-white' : 'text-neutral-300 hover:text-white'}`}
          >
            Password
          </button>
        </div>

        {create && <div className="mt-6 grid gap-3 border border-line bg-panel2 p-3 text-xs sm:grid-cols-2">
          <div><b className="block uppercase tracking-wider text-white">Welcome privilege</b><span className="text-muted">Automatic 10% code applied to Drop 04 releases.</span></div>
          <div><b className="block uppercase tracking-wider text-white"><StoreLocationLink config={config} className="hover:text-accent">Kurudu VIP lounge</StoreLocationLink></b><span className="text-muted">Complimentary fitting suite reservation included.</span></div>
        </div>}

        {authMode === 'otp' ? (
          otpSent ? (
            <form onSubmit={submitOtpVerify} className="mt-8 space-y-4">
              {state.notice && <p role="status" className="border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">{state.notice}</p>}
              <div className="flex items-center justify-between border border-line bg-ink/40 px-4 py-3 text-xs">
                <span className="text-muted">Email: <b className="text-white">{form.email}</b></span>
                <span className={`font-bold ${secondsLeft > 0 ? 'text-accent' : 'text-rose-400'}`}>
                  {secondsLeft > 0 ? `Expires in ${formattedTimer}` : 'Code expired'}
                </span>
              </div>
              <label className="label block">
                6-digit verification code
                <input
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength="8"
                  className="field mt-2 text-center font-display text-2xl tracking-[0.35em]"
                  placeholder="000000"
                  value={otpCode}
                  onChange={(event) => setOtpCode(event.target.value)}
                />
              </label>
              {state.error && <p role="alert" className="text-sm text-rose-400">{state.error}</p>}
              <button className="btn-cobalt w-full py-4" disabled={state.busy || secondsLeft <= 0}>
                {state.busy ? 'Verifying…' : create ? 'Verify & create account' : 'Verify & sign in'}
              </button>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <button
                  type="button"
                  disabled={state.busy}
                  onClick={requestCode}
                  className="text-accent underline hover:text-white disabled:opacity-50"
                >
                  Send new random code
                </button>
                <button
                  type="button"
                  onClick={() => { setOtpSent(false); setOtpCode(''); setSecondsLeft(0); setState({ busy: false, error: '', notice: '' }); }}
                  className="text-muted underline hover:text-white"
                >
                  Change email
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={requestCode} className="mt-8 space-y-4">
              {create && <label className="label block">Full name<input required className="field mt-2" placeholder="Your full name" autoComplete="name" value={form.name} onChange={set('name')} /></label>}
              <label className="label block">Email<input required type="email" className="field mt-2" placeholder="client@ranktel.com" autoComplete="email" value={form.email} onChange={set('email')} /></label>
              {create && <label className="label block">Phone number<input required type="tel" className="field mt-2" placeholder="+234 800 000 0000" autoComplete="tel" value={form.phone} onChange={set('phone')} /></label>}
              {create && <label className="flex items-start gap-3 text-xs text-muted"><input required type="checkbox" className="mt-0.5 accent-[#ff7a1a]" checked={form.terms} onChange={(event) => setForm({ ...form, terms: event.target.checked })} /><span>I agree to the Ranktel client terms and privacy protocol.</span></label>}
              {state.error && <p role="alert" className="text-sm text-rose-400">{state.error}</p>}
              <button className="btn-cobalt w-full py-4" disabled={state.busy}>
                {state.busy ? 'Sending code…' : 'Send verification code'}
              </button>
              <p className="text-center text-xs text-muted">A random one-time verification code will be sent to your email and expires in 1 minute.</p>
            </form>
          )
        ) : (
          <form onSubmit={submitPassword} className="mt-8 space-y-4">
            {create && <label className="label block">Full name<input required className="field mt-2" placeholder="Your full name" autoComplete="name" value={form.name} onChange={set('name')} /></label>}
            <label className="label block">Email<input required type="email" className="field mt-2" placeholder="client@ranktel.com" autoComplete="email" value={form.email} onChange={set('email')} /></label>
            {create && <label className="label block">Phone number<input required type="tel" className="field mt-2" placeholder="+234 800 000 0000" autoComplete="tel" value={form.phone} onChange={set('phone')} /></label>}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="auth-password" className="label">{create ? 'Master password' : 'Password'}</label>
                {!create && (
                  <Link
                    to="/account/forgot-password"
                    state={{ email: form.email }}
                    className="text-xs text-accent hover:underline"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <input
                id="auth-password"
                required
                minLength="8"
                type="password"
                className="field mt-2"
                placeholder="8+ characters"
                autoComplete={create ? 'new-password' : 'current-password'}
                value={form.password}
                onChange={set('password')}
              />
            </div>
            {create && <label className="label block">Confirm password<input required minLength="8" type="password" className="field mt-2" placeholder="Repeat your password" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} /></label>}
            {create && <label className="flex items-start gap-3 text-xs text-muted"><input required type="checkbox" className="mt-0.5 accent-[#ff7a1a]" checked={form.terms} onChange={(event) => setForm({ ...form, terms: event.target.checked })} /><span>I agree to the Ranktel client terms and privacy protocol.</span></label>}
            {state.error && <p role="alert" className="text-sm text-rose-400">{state.error}</p>}
            <button className="btn-cobalt w-full py-4" disabled={state.busy}>{state.busy ? 'Please wait…' : create ? 'Create account' : 'Sign in'}</button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          {create ? 'Already have an account? ' : 'New to Ranktel? '}
          <Link className="text-accent hover:underline" to={create ? '/account' : '/account/create'}>{create ? 'Sign in' : 'Create one'}</Link>
        </p>
      </div>

      {authPopup && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-error-title"
          className="backdrop-enter fixed inset-0 z-50 grid place-items-center bg-black/80 p-4"
          onClick={() => setAuthPopup(false)}
        >
          <div
            className="modal-enter w-full max-w-md border border-white/15 bg-panel p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-rose-400">Sign in failed</p>
                <h2 id="auth-error-title" className="display mt-2 text-2xl">Incorrect email or password</h2>
              </div>
              <button type="button" onClick={() => setAuthPopup(false)} aria-label="Close" className="grid h-8 w-8 place-items-center">
                <Close />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-neutral-300">
              The email or password you entered is incorrect. Please check your details and try again, or reset your password.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className="btn-cobalt flex-1" onClick={() => setAuthPopup(false)}>Try again</button>
              <Link
                to="/account/forgot-password"
                state={{ email: form.email }}
                onClick={() => setAuthPopup(false)}
                className="btn-line flex-1"
              >
                Forgot password?
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
