export const PICKUP_STORES = [
  {
    id: 'kurudu',
    name: 'Kurudu Flagship Store',
    shortName: 'Kurudu',
    address: 'Shop 12, Muneerat Plaza, Nyanya-Karshi Road, Kurudu Phase 5, Abuja',
    phone: '0810 439 6039',
    tel: '+2348104396039',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shop+12+Muneerat+Plaza+Kurudu+Phase+5+Abuja',
  },
  {
    id: 'orozo',
    name: 'Orozo Store',
    shortName: 'Orozo',
    address: 'Shop B15, Peace Plaza, Loko, Orozo, Karishi, Abuja',
    phone: '0903 583 1193',
    tel: '+2349035831193',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shop+B15+Peace+Plaza+Loko+Orozo+Karishi+Abuja',
  },
];

export function getPickupStore(storeId) {
  return PICKUP_STORES.find((s) => s.id === storeId) || PICKUP_STORES[0];
}

const DELIVERY_ZONES = [
  {
    label: 'Kurudu / Orozo / Karshi / Jikwoyi',
    fee: 1500,
    keywords: ['kurudu', 'orozo', 'karshi', 'karishi', 'jikwoyi', 'loko', 'nyanya-karshi'],
  },
  {
    label: 'Nyanya / Karu / Mararaba / Asokoro',
    fee: 2500,
    keywords: ['nyanya', 'karu', 'mararaba', 'maraba', 'asokoro', 'guzape', 'aya'],
  },
  {
    label: 'Central Abuja (Wuse / Maitama / Garki / Central Area)',
    fee: 3500,
    keywords: ['wuse', 'maitama', 'garki', 'central', 'cbd', 'utako', 'jabi', 'mabushi', 'katampe', 'lifecamp', 'life camp', 'gwarinpa', 'jahii', 'jahi'],
  },
  {
    label: 'Outer Abuja (Lugbe / Kubwa / Lokogoma / Apo / Gwagwalada)',
    fee: 4500,
    keywords: ['lugbe', 'kubwa', 'lokogoma', 'apo', 'gudu', 'galadimawa', 'kaura', 'durumi', 'kado', 'bwari', 'gwagwalada', 'kuje', 'airport'],
  },
];

/**
 * Estimates delivery fee automatically from the customer's address & city.
 * Returns { fee, zoneLabel, isEstimate }.
 */
export function estimateDeliveryFee({ address = '', city = '', subtotal = 0, freeThreshold = 160000, backendShippingFee = 0 }) {
  if (subtotal >= freeThreshold && freeThreshold > 0) {
    return { fee: 0, zoneLabel: 'Free delivery threshold reached', isEstimate: false };
  }
  const combined = `${address} ${city}`.trim().toLowerCase();
  if (!combined) {
    return { fee: backendShippingFee || 0, zoneLabel: 'Enter address to calculate fee', isEstimate: true };
  }
  for (const zone of DELIVERY_ZONES) {
    if (zone.keywords.some((kw) => combined.includes(kw))) {
      return { fee: zone.fee, zoneLabel: zone.label, isEstimate: true };
    }
  }
  if (combined.includes('abuja') || combined.includes('fct')) {
    return { fee: 3500, zoneLabel: 'Abuja FCT standard dispatch', isEstimate: true };
  }
  return { fee: 6500, zoneLabel: 'Interstate courier delivery (Nigeria)', isEstimate: true };
}
