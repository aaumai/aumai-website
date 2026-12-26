import { metaBrowserIds } from './metaBrowserIds';

/**
 * Hands the /basic form to Aumy itself (aum-ehr-api, POST /public/basic-form), so that a clinic which then registers in
 * the phone app with the same mobile is tied to the ad it came from, and finds its details filled in (owner, 25 Dec 2026).
 * Called straight from the browser: the server takes the address and the browser's name from the request itself.
 * Never waited for and never an error on screen: the form must not stand between a dentist and the app.
 */
const URL_ = 'https://aumy.aumai.co.in/api/v1/public/basic-form';
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ad_id', 'adset_id', 'campaign_id'];

/** What the ad click left in this browser: Meta's ids, the address's utm tags and ad ids, and the tag's browser id. Read when called. Also sent with a store tap (src/lib/basicStoreTap.js). */
export function adClick() {
  const q = new URLSearchParams(window.location.search);
  const ids = metaBrowserIds();
  const out = { fbclid: ids.fbclid, fbc: ids.fbc, fbp: ids.fbp, landing_url: `${window.location.origin}${window.location.pathname}` };
  TAGS.forEach((k) => { out[k] = q.get(k); });
  try { out.anon_id = window.localStorage.getItem('aumy_anon'); } catch (e) { /* storage may be blocked */ }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v).map(([k, v]) => [k, String(v).slice(0, 500)]));
}

export function handOverBasicForm({ name, clinic, mobile, email, chairs }) {
  try {
    fetch(URL_, {
      method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, clinic, mobile, email, chairs, ad_click: adClick() }),
    }).catch(() => {});
  } catch (e) { /* the visitor goes on either way */ }
}
