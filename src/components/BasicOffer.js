import { useEffect, useState } from 'react';
import { BASIC_FREE_MONTH } from '../data/basicSwitches';
import { UNREAD } from '../data/basicStart';

/**
 * Which price words /basic, /pricing and /refund show, from Aumy itself: GET /public/basic-offer, the same answer the
 * sign-up goes by.
 *
 *   price 'on'    ₹5,000 for life for a clinic that signs up by itself (owner, 27 Dec 2026: "keep 5k event after 25 clinic");
 *                 also what the page arrives with, and what stays when the answer cannot be read
 *         'over'  we ended that (price_open false): the price on /pricing, and no offer on the page
 *   free           the free first month (owner, 27 Dec 2026), or null. Aumy sends free_month only while it gives one, so no page
 *                  offers what the sign-up does not give.
 *
 * Until Aumy has answered, and when it cannot be read, the page says UNREAD (src/data/basicStart.js): no free month, until
 * BASIC_FREE_MONTH_IN_BUILD. From the day after the last day to sign up the free month goes by itself, whatever Aumy says.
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
        if (!r.ok || !success || typeof data.price_open !== 'boolean') return;
        setOffer({ price: data.price_open ? 'on' : 'over', free: freeMonth(data.free_month) });
      } catch (e) { /* the words on the page stay */ }
    };
    const back = () => { if (document.visibilityState === 'visible') read(); };
    read();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  return offer;
}
