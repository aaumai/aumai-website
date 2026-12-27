import { useEffect, useState } from 'react';

/**
 * Which price words /basic shows, from Aumy itself: GET /public/basic-offer, the same count the sign-up goes by.
 *
 *   'first'  places are left: "for the first 25 clinics" (also what the page arrives with, and what stays when the answer
 *            cannot be read)
 *   'on'     the last place is gone and the price goes on (owner, 27 Dec 2026: "keep 5k event after 25 clinic", no limit
 *            for now): the same price, with nothing about the first 25
 *   'over'   we ended the price (price_open false): the public price, and no offer on the page
 *
 * The page never shows a number of places (owner, 26 Dec 2026). Read on opening, and again when the visitor comes back to
 * the page. An older Aumy that does not send price_open counts as not read.
 */
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';

export function useBasicOffer() {
  const [offer, setOffer] = useState('first');
  useEffect(() => {
    const read = async () => {
      try {
        const r = await fetch(API, { headers: { Accept: 'application/json' } });
        const { success, data } = await r.json();
        if (!r.ok || !success || typeof data.price_open !== 'boolean' || !Number.isInteger(data.places_left)) return;
        if (!data.price_open) setOffer('over'); else setOffer(data.places_left > 0 ? 'first' : 'on');
      } catch (e) { /* the words on the page stay */ }
    };
    const back = () => { if (document.visibilityState === 'visible') read(); };
    read();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  return offer;
}
