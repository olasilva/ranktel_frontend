import { useState } from 'react';

export default function CopyTrackingCode({ trackingId, label = 'tracking code' }) {
  const [message, setMessage] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(trackingId);
      setMessage('Copied');
    } catch {
      setMessage('Copy failed; select the code to copy it.');
    }
  };

  return (
    <>
      <button type="button" className="text-accent underline" onClick={copy} aria-label={`Copy ${label}`}>Copy code</button>
      {message && <span role="status">{message}</span>}
    </>
  );
}
