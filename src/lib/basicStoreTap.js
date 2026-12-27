import { adClick } from './basicFormHandover';

/**
 * Tells Aumy that this visitor tapped a store button on /basic (aum-ehr-api, POST /public/basic-store-tap, migration 1567;
 * owner, 27 Dec 2026). The app that is then installed knows little of the ad. Aumy keeps this tap with the ad click this
 * browser carries, under a random id that also stands on the Google Play link (playUrl): the app gets it from Google Play, so
 * its sign-up is joined to this very tap. When the app cannot say, a sign-up from the same network and the same kind of phone
 * is tied to it. The server takes the address and the browser's name from the request itself.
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

/** A random id for one tap (uuid): it says nothing about the visitor. null = this browser cannot make one. */
export function newTapId() {
  try {
    if (typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    const b = window.crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] % 16) + 64; b[8] = (b[8] % 64) + 128;
    return Array.from(b, (x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join('');
  } catch (e) { return null; }
}

/** `store` = 'play' | 'appstore', the same word the page tells our pixel; `tapId` = the id on the Google Play link. true = something was sent. */
export function tellStoreTap(store, tapId = null) {
  try {
    if (!STORES.includes(store) || !LIVE_HOSTS.includes(window.location.hostname)) return false;
    const body = JSON.stringify({ store, ...(tapId ? { tap_id: tapId } : {}), ad_click: adClick() });
    if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(URL_, body)) return true;
    if (typeof window.fetch !== 'function') return false;
    window.fetch(URL_, { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body }).catch(() => {});
    return true;
  } catch (e) { return false; /* the visitor goes on either way */ }
}
