import { STORE_PICKUP_MAP_URL } from '../api.js';

export default function StoreLocationLink({ config, mapUrl, children, className = '' }) {
  return (
    <a href={mapUrl || config?.pickupMapUrl || STORE_PICKUP_MAP_URL} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
