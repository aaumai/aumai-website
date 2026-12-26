import { ANDROID_APP_SIGNUP_OPEN, IOS_APP_SIGNUP_OPEN, SIGNUP_URL } from '../data/basicStart';
import { APP_STORE_URL, PLAY_STORE_URL } from '../data/appStores';
import { metaBrowserIds } from './metaBrowserIds';
import { withAdTags } from './withAdTags';

/**
 * Where the main button on /basic sends this visitor (owner, 26 Dec 2026: no form, "directly route them to download aumy
 * on playstore or appstore"): an Android phone or tablet to Google Play, an iPhone or iPad to the App Store, anything else
 * to the sign-up in its browser. The two switches in src/data/basicStart.js can send either phone to the browser instead.
 *
 * `to` is also what the page tells our pixel with BasicStartTap: 'play' | 'appstore' | 'web'.
 */

/** What the page shows before it knows the device (the finished page in the first file, scripts/staticPage.js): works on anything. */
export const FIRST_ROUTE = { to: 'web', href: SIGNUP_URL };

/** 'ios' | 'android' | 'other'. The same test as /app (src/data/appStores.js): an iPad says it is a Mac, with touch. */
export function deviceOf(nav = typeof navigator === 'undefined' ? null : navigator) {
  const ua = (nav && nav.userAgent) || '';
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

/**
 * Google Play, told where the download came from: utm_source=aumai_basic&utm_medium=web, and the ad's click id when this
 * page's address has one. The app does not read it yet; Google Play hands it to the app on first open, for later.
 */
export function playUrl(search = window.location.search) {
  const from = new URLSearchParams({ utm_source: 'aumai_basic', utm_medium: 'web' });
  let fbclid = null;
  try { fbclid = new URLSearchParams(search).get('fbclid'); } catch (e) { fbclid = null; }
  if (fbclid) from.set('fbclid', fbclid.slice(0, 500));
  return `${PLAY_STORE_URL}&referrer=${encodeURIComponent(from.toString())}`;
}

/**
 * The sign-up in this browser, with what ties it to the ad. Everything on this page's address goes along (fbclid, utm_*,
 * ad_id, adset_id, campaign_id), and so do Meta's two cookies and the tag's browser id: the sign-up is on another address,
 * and reads all of these from its own (aum-ehr-web, src/lib/signup/ad-click.ts). Read at the tap, not when the page opens:
 * the cookies can appear a moment after the page.
 */
export function webSignupUrl() {
  const u = new URL(withAdTags(SIGNUP_URL));
  const ids = metaBrowserIds();
  [['fbc', ids.fbc], ['fbp', ids.fbp], ['aumy_anon', ids.anon_id]].forEach(([k, v]) => { if (v && !u.searchParams.has(k)) u.searchParams.set(k, v); });
  return u.toString();
}

export function startRoute(device = deviceOf(), search = window.location.search) {
  if (device === 'android' && ANDROID_APP_SIGNUP_OPEN) return { to: 'play', href: playUrl(search) };
  if (device === 'ios' && IOS_APP_SIGNUP_OPEN) return { to: 'appstore', href: APP_STORE_URL };
  return { to: 'web', href: webSignupUrl() };
}
