import { useEffect, useState } from 'react';

/**
 * Which price words /basic shows, from Aumy itself: GET /public/basic-offer.
 *
 *   'on'     ₹5,000 a month for life (what the page arrives with, and what stays when the answer cannot be read)
 *   'over'   we ended the price (price_open false): the public price, and no offer on the page
 *
 * "The first 25 clinics pay half" is gone since 27 Dec 2026 (owner: "on pricing page make price of basic as 5k per month
 * from 10k"): with ₹5,000 on /pricing for everyone, "half" is no longer true. The page never shows a number of places
 * (owner, 26 Dec 2026). Read on opening, and again when the visitor comes back to the page. An older Aumy that does not
 * send price_open counts as not read.
 */
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';

export function useBasicOffer() {
  const [offer, setOffer] = useState('on');
  useEffect(() => {
    const read = async () => {
      try {
        const r = await fetch(API, { headers: { Accept: 'application/json' } });
        const { success, data } = await r.json();
        if (!r.ok || !success || typeof data.price_open !== 'boolean') return;
        setOffer(data.price_open ? 'on' : 'over');
      } catch (e) { /* the words on the page stay */ }
    };
    const back = () => { if (document.visibilityState === 'visible') read(); };
    read();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  return offer;
}
