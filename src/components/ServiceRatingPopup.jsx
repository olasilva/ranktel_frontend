import { useEffect, useState } from 'react';
import { sendReview } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { Close } from './Icons.jsx';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
};

export default function ServiceRatingPopup({ open, onClose, orderNo, defaultName = '', defaultLocation = '' }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [name, setName] = useState(defaultName || user?.name || '');
  const [location, setLocation] = useState(defaultLocation || '');
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  useEffect(() => {
    if (!open) return undefined;
    if (!name && (defaultName || user?.name)) {
      setName(defaultName || user?.name || '');
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, defaultName, user?.name, name]);

  if (!open) return null;

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ state: 'loading', message: '' });
    try {
      const result = await sendReview({
        name: name.trim() || 'Ranktel Customer',
        location: location.trim(),
        size: '',
        rating,
        title: orderNo ? `Service rating for ${orderNo}` : 'Store & order service rating',
        body: comment.trim() || `Rated our service ${rating}/5 (${RATING_LABELS[rating]}).`,
      });
      setStatus({
        state: 'done',
        message: result?.message || 'Thank you for rating our service!',
      });
    } catch (err) {
      setStatus({
        state: 'error',
        message: err?.message || 'Could not submit your rating right now.',
      });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-rating-title"
      className="backdrop-enter fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/80 p-4"
      onClick={onClose}
    >
      <div
        data-lenis-prevent
        className="modal-enter w-full max-w-md border border-white/15 bg-panel p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Order placed</p>
            <h2 id="service-rating-title" className="display mt-2 text-2xl">Rate our service</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close rating popup" className="grid h-8 w-8 shrink-0 place-items-center">
            <Close />
          </button>
        </div>

        {status.state === 'done' ? (
          <div className="mt-5 space-y-5">
            <p className="text-sm leading-relaxed text-emerald-400">{status.message}</p>
            <button type="button" className="btn-cobalt w-full" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <p className="text-sm text-muted">
              How was your ordering and checkout experience{orderNo ? ` for ${orderNo}` : ''}?
            </p>

            <div>
              <div className="flex items-center justify-between">
                <span className="label">Your rating</span>
                <span className="text-xs font-semibold text-accent">{rating}/5 · {RATING_LABELS[rating]}</span>
              </div>
              <div className="mt-2 flex gap-2" role="radiogroup" aria-label="Service rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={rating === star}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    onClick={() => setRating(star)}
                    className={`flex-1 py-2 text-lg transition ${star <= rating ? '!border-accent !bg-accent/15 text-accent' : 'text-neutral-500 hover:text-neutral-200'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="label">
                Your name
                <input
                  required
                  className="field mt-1.5"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label className="label">
                City (optional)
                <input
                  className="field mt-1.5"
                  placeholder="e.g. Abuja"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </label>
            </div>

            <label className="label block">
              Feedback (optional)
              <textarea
                rows="3"
                className="field mt-1.5 resize-y"
                placeholder="Tell us what went well or what we can improve…"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
            </label>

            {status.state === 'error' && <p role="alert" className="text-sm text-rose-400">{status.message}</p>}

            <div className="flex gap-3 pt-1">
              <button type="button" className="btn-line flex-1" onClick={onClose}>Maybe later</button>
              <button type="submit" className="btn-cobalt flex-1" disabled={status.state === 'loading'}>
                {status.state === 'loading' ? 'Sending…' : 'Submit rating'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
