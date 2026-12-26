import { adClick } from './basicFormHandover';

/**
 * Tells Aumy that this visitor tapped a store button on /basic (aum-ehr-api, POST /public/basic-store-tap, migration 1567;
 * owner, 27 Dec 2026). The app that is then installed knows nothing of the ad, so a sign-up in it has no ad click. Aumy
 * keeps this tap with the ad click this browser carries, and ties a sign-up in the app from the same network and the same
 * kind of phone to it. The server takes the address and the browser's name from the request itself.
 *
 *   - Sent with navigator.sendBeacon, which is made to leave while the page is being left; a browser without it (or one
 *     that refuses the beacon) sends the same with fetch keepalive. Text, so the browser asks no permission first.
 *   - Only what the ad click left: no name, mobile or email. There is nothing to read back, and nothing is shown.
 *   - Only on the live site (aumai.co.in): a local build or a preview sends nothing.
 *   - Never waited for and never throws: the tap opens the store whatever happens here.
 */
const URL_ = 'https://aumy.aumai.co.in/api/v1/public/basic-store-tap';
const LIVE_HOSTS = ['aumai.co.in', 'www.aumai.co.in'];
const STORES = ['play', 'appstore'];

/** `store` = 'play' | 'appstore', the same word the page tells our pixel. true = something was sent. */
export function tellStoreTap(store) {
  try {
    if (!STORES.includes(store) || !LIVE_HOSTS.includes(window.location.hostname)) return false;
    const body = JSON.stringify({ store, ad_click: adClick() });
    if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(URL_, body)) return true;
    if (typeof window.fetch !== 'function') return false;
    window.fetch(URL_, { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body }).catch(() => {});
    return true;
  } catch (e) { return false; /* the visitor goes on either way */ }
}
