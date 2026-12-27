import { OPTIN } from '../data/basicFilmOptin';
import { REF_IN_LINK, SEEN_KEY } from './basicFilmGate';
import { watchSession } from '../utils/vslWatch';

/**
 * The opt-in before the film on /basic: the checks, the sending and what this browser remembers (owner, 27 Dec 2026). The
 * film never waits for any of it: it starts in the tap, and this runs beside it.
 *
 *   - Sent to Aumy Business Manager (POST /public/sales-call/funnel/basic-optin), which keeps the person, sends the
 *     WhatsApp with their own link and answers { ref, first_name }.
 *   - Our server slow or down: tried again quietly while the page is open, and once more when it is left. Trying twice is
 *     safe: the server knows a repeat.
 *   - Remembered in this browser only after our server said yes, and then only the reference, never the name or the number.
 */
export const OPTIN_URL = 'https://bm.aumyai.com/api/v1/public/sales-call/funnel/basic-optin';
export const WATCH_KEY = 'aumy_basic_film_session';
/** Waits before the next tries, in ms; the last one repeats. */
export const AGAIN_MS = [2000, 5000, 15000, 30000, 60000];
const TRIES = 20;
const TIMEOUT_MS = 12000;

const letters = (s) => (s.match(/\p{L}/gu) || []).length;
// The server's own list and rules (BM booking-guard.logic checkPersonName), so the visitor hears it here, before the film.
const JUNK = new Set(['yes', 'yep', 'yeah', 'no', 'test', 'testing', 'abc', 'abcd', 'asdf', 'qwerty', 'na', 'n/a', 'nil', 'none', 'xyz', 'hi', 'hello', 'ok',
  'okay', 'hmm', 'aaa', 'xxx', 'clinic', 'dental', 'dentist', 'doctor', 'dr', 'name', 'my clinic', 'udd']);

/** What is wrong with the name, or null. */
export function nameProblem(raw) {
  const v = String(raw || '').replace(/\s+/g, ' ').trim();
  if (letters(v) < 2) return OPTIN.badName;
  if (!/^\p{L}[\p{L}\s.'-]*$/u.test(v)) return OPTIN.badLetters;
  const words = v.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter((w) => w && !/^(dr|mr|mrs|ms)$/.test(w));
  return !words.length || words.every((w) => JUNK.has(w)) ? OPTIN.junkName : null;
}

/** What is wrong with the number, or null. India without a country code; any other country with "+" (BM pagePhoneToE164). */
export function numberProblem(raw) {
  const s = String(raw || '').trim();
  const d = s.replace(/\D/g, '');
  const ok = s.length <= 25 && (s.startsWith('+') ? d.length >= 8 && d.length <= 15 : /^(?:0|91)?[6-9]\d{9}$/.test(d));
  return ok ? null : OPTIN.badNumber;
}

/** The reference in the link from our WhatsApp message (?r=), or null. */
export function linkRef() {
  try {
    const r = new URLSearchParams(window.location.search).get('r');
    return r && new RegExp(REF_IN_LINK).test(r) ? r.replace(/\.$/, '') : null;
  } catch (e) { return null; }
}

/** What this browser remembers of an opt-in: { ref } (ref may be null), or null. */
export function remembered() {
  try {
    const s = JSON.parse(window.localStorage.getItem(SEEN_KEY) || 'null');
    return s && typeof s === 'object' ? { ref: typeof s.ref === 'string' && new RegExp(REF_IN_LINK).test(s.ref) ? s.ref : null } : null;
  } catch (e) { return null; }
}

// The reference of an opt-in made on this very page view: browsers that block storage still count the seconds as theirs.
let current = null;
/** Whose seconds these are: the link's own reference first, then the opt-in of this browser. */
export const filmRef = () => linkRef() || current || (remembered() || {}).ref || null;

export function remember(ref) {
  current = typeof ref === 'string' ? ref : null;
  try { window.localStorage.setItem(SEEN_KEY, JSON.stringify({ ref: current, at: new Date().toISOString() })); } catch (e) { /* asked again next time */ }
}

/** The ad this visit came from, as it stands on the page's address. */
function adMarks() {
  const out = {};
  try {
    const q = new URLSearchParams(window.location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ad_id', 'adset_id', 'campaign_id', 'fbclid'].forEach((k) => { const v = q.get(k); if (v) out[k] = v.slice(0, 500); });
  } catch (e) { /* no marks */ }
  return out;
}

/** Sends the opt-in, again and again if it must, and never throws or holds anything up. Returns a stop function. */
export function sendOptIn({ name, phone, trap }) {
  if (typeof window === 'undefined' || !window.fetch) return () => undefined;
  const body = JSON.stringify({ name: name.trim(), phone: phone.trim(), bf_trap: trap || '', session_id: watchSession(WATCH_KEY), ad: adMarks() });
  let done = false;
  let busy = false;
  let tries = 0;
  let timer = null;

  // text/plain: no CORS preflight, so it is one round trip and survives the page closing (keepalive). No cookies.
  const post = (signal) => window.fetch(OPTIN_URL, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true, mode: 'cors', credentials: 'omit', signal });
  const finish = () => {
    done = true;
    clearTimeout(timer);
    window.removeEventListener('pagehide', onLeave);
    window.removeEventListener('online', attempt);
  };
  async function attempt() {
    if (done || busy) return;
    busy = true;
    tries += 1;
    clearTimeout(timer);
    const stop = typeof AbortController === 'function' ? new AbortController() : null;
    const late = stop && setTimeout(() => stop.abort(), TIMEOUT_MS);
    try {
      const res = await post(stop ? stop.signal : undefined);
      if (res.ok) {
        const { data } = await res.json();
        if (data) { finish(); remember(data.ref); return; }
      // Refused for what was typed: the same words again would be refused again. Not remembered: asked again next time.
      } else if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) { finish(); return; }
    } catch (e) { /* no answer: again in a moment */ } finally { clearTimeout(late); busy = false; }
    if (!done && tries < TRIES) timer = setTimeout(attempt, AGAIN_MS[Math.min(tries, AGAIN_MS.length) - 1]);
  }
  // Leaving before it was saved: once more, which the browser finishes after the page is gone.
  function onLeave() { if (!done) { try { post().catch(() => undefined); } catch (e) { /* nothing more to do */ } } }
  window.addEventListener('pagehide', onLeave);
  window.addEventListener('online', attempt);
  attempt();
  return finish;
}

/** Our pixel hears that somebody opted in, and nothing about who. Not loaded yet: again in 2 seconds, five times. */
export function tellOptIn(left = 5, eventID = `basicoptin_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`) {
  if (typeof window.fbq !== 'function') { if (left) setTimeout(() => tellOptIn(left - 1, eventID), 2000); return; }
  try { window.fbq('trackCustom', 'BasicOptIn', { content_name: 'aumy_basic' }, { eventID }); } catch (e) { /* the film goes on */ }
}
