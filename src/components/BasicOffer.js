import { useEffect, useState } from 'react';
import { BASIC_FREE_MONTH } from '../data/basicSwitches';
import { UNREAD } from '../data/basicStart';

/**
 * Which price words /basic, /pricing and /refund show, from Aumy itself: GET /public/basic-offer, the same answer the
 * sign-up goes by.
 *
 *   price 'first'  places are left: "for the first 25 clinics" (also what the page arrives with, and what stays when the
 *                  answer cannot be read)
 *         'on'     the last place is gone and the price goes on (owner, 27 Dec 2026: "keep 5k event after 25 clinic", no
 *                  limit for now): the same price, with nothing about the first 25
 *         'over'   we ended the price (price_open false): the public price, and no offer on the page
 *   free           the free first month (owner, 27 Dec 2026), or null. Aumy sends free_month only while it gives one, so no page
 *                  offers what the sign-up does not give. While there is one, nothing is said about the first 25.
 *
 * Until Aumy has answered the page says UNREAD (src/data/basicStart.js), with the last day to sign up. From the day after it,
 * the free month goes by itself, also when Aumy cannot be read.
 *
 * The page never shows a number of places (owner, 26 Dec 2026). Read on opening, and again when the visitor comes back to
 * the page. An older Aumy that does not send price_open counts as not read.
 */
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';

const whole = (n) => Number.isInteger(n) && n > 0;
/** Today in India, as '2027-01-31': the date in Aumy's answer is an Indian one. */
const today = () => new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
const still = (f) => (f && (!f.sign_up_by || today() <= f.sign_up_by) ? f : null);
const freeMonth = (f) => {
  if (!BASIC_FREE_MONTH || !f || f.on !== true || !whole(f.days) || !whole(f.start_within_days) || !whole(f.approval_minor)) return null;
  if (f.sign_up_by && !/^\d{4}-\d{2}-\d{2}$/.test(f.sign_up_by)) return null;
  return still(f);
};

export function useBasicOffer() {
  const [offer, setOffer] = useState(UNREAD);
  useEffect(() => {
    setOffer((o) => (o.free && !still(o.free) ? { price: o.price, free: null } : o));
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
