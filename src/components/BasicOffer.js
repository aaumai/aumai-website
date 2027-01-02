import { useEffect, useState } from 'react';
import { BASIC_FREE_MONTH } from '../data/basicSwitches';
import { UNREAD } from '../data/basicStart';

/**
 * Whether /basic, /pricing and /refund offer the first month free, from Aumy itself: GET /public/basic-offer, the same
 * answer the sign-up goes by.
 *
 *   free           the free first month (owner, 27 Dec 2026), or null. Aumy sends free_month only while it gives one, so no page
 *                  offers what the sign-up does not give. BASIC_FREE_MONTH false (since 30 Dec 2026) = always null.
 *
 * The price is NOT read here since 30 Dec 2026 (one price for every new clinic, ₹6,740 a month + GST since 2 Jan 2027): it is OFFER in
 * src/data/basicStart.js, so the pages say the same before and after the sign-up's own price changes. Aumy's price_open
 * (the ₹5,000 of before) changes nothing on the site.
 *
 * Until Aumy has answered, and when it cannot be read, the page says UNREAD (src/data/basicStart.js): no free month, until
 * BASIC_FREE_MONTH_IN_BUILD. From the day after the last day to sign up the free month goes by itself, whatever Aumy says.
 *
 * The page never shows a number of places (owner, 26 Dec 2026). Read on opening, and again when the visitor comes back to
 * the page.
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
    setOffer((o) => (o.free && !still(o.free) ? { free: null } : o));
    const read = async () => {
      try {
        const r = await fetch(API, { headers: { Accept: 'application/json' } });
        const { success, data } = await r.json();
        if (!r.ok || !success || !data) return;
        setOffer({ free: freeMonth(data.free_month) });
      } catch (e) { /* the words on the page stay */ }
    };
    const back = () => { if (document.visibilityState === 'visible') read(); };
    read();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  return offer;
}
