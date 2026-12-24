import React, { useCallback, useEffect, useState } from 'react';
import { OFFER } from '../data/basicStart';

/**
 * The live places counter on /basic (owner, 24 Dec 2026: "increase the live counter from 15 to 16 and so on and keep
 * the number beating like a heart beating"). The number is the site backend's count: the partner's 15 + every clinic that
 * saved a place. Read on opening, every 20 seconds while the page is in view, and right after this visitor saves theirs.
 * When it cannot be read, only the starting number is shown and nothing is said about how many are left.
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

export function PlacesCounter({ places }) {
  const taken = places ? places.taken : OFFER.reserved;
  return (
    <p className="bs-count" aria-live="polite">
      <strong key={taken} className="bs-beat">{taken}</strong>
      <span>of {OFFER.places} places taken</span>
    </p>
  );
}
