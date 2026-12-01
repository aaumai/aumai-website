import { useEffect, useState } from 'react';
import { BOOKING_CONFIG_URL, BOOKING_CONFIG_META, DEFAULTS, parseBookingConfig } from '../data/bookingConfig';

/**
 * BM's call-booking switches in the browser (src/data/bookingConfig.js says what they mean).
 *
 *   - First value: what the build saw, from <meta name="aumy-booking-config"> (scripts/prerender.js writes it into every
 *     page, outside #root, so it survives React's mount). No meta (e.g. `npm start`) → DEFAULTS.
 *   - Then ONE request to BM per page load, shared by every component. A good answer replaces the value and every
 *     useBookingConfig() re-renders; a failure (network, CORS on a preview host, odd JSON) keeps the first value.
 *   - Never blocks a render, never throws, sends no cookies.
 */

let current = null;
let loading = null;
const listeners = new Set();

function fromMeta() {
  try {
    const el = typeof document !== 'undefined' && document.querySelector(`meta[name="${BOOKING_CONFIG_META}"]`);
    return (el && parseBookingConfig(JSON.parse(el.getAttribute('content') || ''))) || null;
  } catch (e) {
    return null;
  }
}

export function getBookingConfig() {
  if (!current) current = fromMeta() || { ...DEFAULTS };
  return current;
}

export function loadBookingConfig() {
  if (loading) return loading;
  if (typeof window === 'undefined' || !window.fetch) {
    loading = Promise.resolve(getBookingConfig());
    return loading;
  }
  loading = window.fetch(BOOKING_CONFIG_URL, { method: 'GET', mode: 'cors', credentials: 'omit' })
    .then((r) => (r.ok ? r.json() : null))
    .then((body) => {
      const c = parseBookingConfig(body);
      const was = getBookingConfig();
      if (c && (c.deposit_required !== was.deposit_required || c.website_required !== was.website_required)) {
        current = c;
        listeners.forEach((fn) => fn(c));
      }
      return getBookingConfig();
    })
    .catch(() => getBookingConfig());
  return loading;
}

/** { deposit_required, website_required }: the build's value on the first render, BM's live one once it answers. */
export function useBookingConfig() {
  const [config, setConfig] = useState(getBookingConfig);
  useEffect(() => {
    listeners.add(setConfig);
    setConfig(getBookingConfig()); // in case BM answered between the first render and this effect
    loadBookingConfig();
    return () => { listeners.delete(setConfig); };
  }, []);
  return config;
}
