const FALLBACK_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Kurudu, Abuja FCT')}`;

export default function StoreLocationLink({ config, children, className = '' }) {
  return (
    <a href={config?.pickupMapUrl || FALLBACK_MAP_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
