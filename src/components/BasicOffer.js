import { useEffect, useState } from 'react';
import { BASIC_FREE_MONTH, FREE_MONTH } from '../data/basicStart';

/**
 * Which price words /basic shows, from Aumy itself: GET /public/basic-offer.
 *
 *   'on'     ₹5,000 a month for life (what the page arrives with, and what stays when the answer cannot be read)
 *   'over'   we ended the price (price_open false): the public price, and no offer on the page
 *
 * And `free`: the numbers of the free first month (owner, 27 Dec 2026), or null = the offer before it. Aumy sends free_month
 * only while it gives one, so the page and the sign-up never say different things. Until Aumy has answered, or when it cannot
 * be read, BASIC_FREE_MONTH in src/data/basicSwitches.js decides. While the first month is free the words are the same for
 * every clinic: nothing about the first 25.
 *
 * The page never shows a number of places (owner, 26 Dec 2026). Read on opening, and again when the visitor comes back to
 * the page. An older Aumy that does not send price_open counts as not read.
 */
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';

const FIRST = { price: 'first', free: BASIC_FREE_MONTH ? FREE_MONTH : null };
const whole = (n) => Number.isInteger(n) && n > 0;
const freeMonth = (f) => {
  if (!f || f.on !== true) return null;
  return whole(f.days) && whole(f.start_within_days) && whole(f.approval_minor) ? f : FREE_MONTH;
};

export function useBasicOffer() {
  const [offer, setOffer] = useState(FIRST);
  useEffect(() => {
    const read = async () => {
      try {
        const r = await fetch(API, { headers: { Accept: 'application/json' } });
        const { success, data } = await r.json();
        if (!r.ok || !success || typeof data.price_open !== 'boolean' || !Number.isInteger(data.places_left)) return;
        const left = data.places_left > 0 ? 'first' : 'on';
        setOffer({ price: data.price_open ? left : 'over', free: freeMonth(data.free_month) });
      } catch (e) { /* the words on the page stay */ }
    };
    const back = () => { if (document.visibilityState === 'visible') read(); };
    read();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  return offer;
}
