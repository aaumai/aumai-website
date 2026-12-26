import { useCallback, useEffect, useState } from 'react';

/**
 * How many of the first places are taken, from the site backend. The page no longer shows the number (owner, 26 Dec 2026:
 * "remove that beating count ... just have plain simple 5000 + gst for first 25 clinics"); it is read only to know when
 * every place is gone, so the page can turn into the waiting list. Read on opening, every 20 seconds while the page is in
 * view, and right after this visitor saves their place. When it cannot be read, the offer simply stays open.
 */
const API = 'https://site-api.aumai.co.in/api/aumai/basic-places';
const EVERY_MS = 20000;

export function useBasicPlaces() {
  const [places, setPlaces] = useState(null);
  const refresh = useCallback(async () => {
    try {
      const r = await fetch(API, { headers: { Accept: 'application/json' } });
      const d = await r.json();
      if (r.ok && d.success && Number.isInteger(d.taken) && Number.isInteger(d.left)) setPlaces({ taken: d.taken, total: d.total, left: d.left });
    } catch (e) { /* the last number that was read stays */ }
  }, []);
  useEffect(() => {
    refresh();
    const t = setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, EVERY_MS);
    return () => clearInterval(t);
  }, [refresh]);
  return { places, refresh };
}
