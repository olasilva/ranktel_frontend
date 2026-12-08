import { useEffect, useRef } from 'react';
import { Close } from './Icons.jsx';
import Photo from './Photo.jsx';

export default function LatestUpdatePopup({ update, onClose }) {
  const closeButton = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const date = update.updatedAt || update.createdAt;
  const viewUpdates = () => {
    onClose();
    window.setTimeout(() => {
      document.getElementById('latest-updates-heading')?.scrollIntoView({ behavior: 'smooth' });
    }, 0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="latest-update-title"
      className="backdrop-enter fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/80 p-4"
      onClick={onClose}
    >
      <article
        className="modal-enter max-h-[85vh] w-full max-w-xl overflow-y-auto border border-white/15 bg-ink/90 shadow-2xl backdrop-blur-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {update.image_url && <Photo img={update.image_url} alt="" className="aspect-[16/9]" />}
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Upcoming from Ranktel</p>
              {date && <p className="mt-2 text-xs text-muted">{new Date(date).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}</p>}
            </div>
            <button ref={closeButton} type="button" className="grid h-9 w-9 shrink-0 place-items-center" aria-label="Close latest update" onClick={onClose}>
              <Close />
            </button>
          </div>
          <h2 id="latest-update-title" className="display mt-4 text-3xl">{update.title}</h2>
          <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-300">{update.body}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-cobalt" onClick={viewUpdates}>See latest updates</button>
            <button type="button" className="btn-line" onClick={onClose}>Close</button>
          </div>
        </div>
      </article>
    </div>
  );
}
