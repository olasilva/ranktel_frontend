import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { requestPasswordReset } from '../api.js';
import Seo from '../components/Seo.jsx';

const SUPPORT_WHATSAPP_NUMBER = '2349035831193';

export default function ForgotPassword() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;
    setBusy(true);
    setError('');
    try {
      const response = await requestPasswordReset(cleanEmail);
      setResult({
        mode: 'api',
        email: cleanEmail,
        message: response?.message || `If an account exists for ${cleanEmail}, password reset instructions have been sent.`,
      });
    } catch (err) {
      if (err?.status === 404 || err?.status === 405 || err?.status === 501) {
        setResult({
          mode: 'support',
          email: cleanEmail,
          message: `We have prepared a password reset request for ${cleanEmail}. Contact our support team on WhatsApp to reset your password right away.`,
        });
      } else {
        setError(err?.message || 'Unable to process your request right now.');
      }
    } finally {
      setBusy(false);
    }
  };

  const whatsappText = encodeURIComponent(
    `Hello Ranktel Support, please help me reset the password for my account: ${result?.email || email.trim()}`,
  );

  return (
    <main className="wrap grid min-h-[calc(100vh-10rem)] items-center py-12">
      <Seo
        title="Forgot Password | Ranktel Collection"
        description="Reset your Ranktel Collection account password."
        path="/account/forgot-password"
        noindex
      />
      <div className="mx-auto w-full max-w-xl border border-line bg-panel p-6 sm:p-12">
        <p className="eyebrow">Account recovery // Ranktel</p>
        <h1 className="display mt-4 text-3xl sm:text-5xl">Forgot your password?</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Enter the email address linked to your Ranktel account and we will help you regain access.
        </p>

        {result ? (
          <div className="mt-8 space-y-5 border border-line bg-panel2 p-5">
            <p className="text-sm font-semibold text-emerald-400">Reset request ready</p>
            <p className="text-sm leading-relaxed text-neutral-200">{result.message}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              {result.mode === 'support' && (
                <a
                  href={`https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${whatsappText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cobalt"
                >
                  Reset via WhatsApp →
                </a>
              )}
              <Link to="/account" className="btn-line">Back to sign in</Link>
              <button
                type="button"
                className="text-xs text-accent underline"
                onClick={() => setResult(null)}
              >
                Use another email
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="label block">
              Email address
              <input
                required
                type="email"
                className="field mt-2"
                placeholder="client@ranktel.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
            <button className="btn-cobalt w-full py-4" disabled={busy}>
              {busy ? 'Sending request…' : 'Reset password'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          Remembered your password?{' '}
          <Link className="text-accent hover:underline" to="/account">Back to sign in</Link>
        </p>
      </div>
    </main>
  );
}
