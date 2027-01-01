/**
 * Watch beacons for the Aumy sales video (VSL) in the home hero (owner, 2026-12-01: "Can i get a notification when
 * somebody watches our vsl and for how many minutes they watches"). They go to Aumy Business Manager
 * (bm.aumyai.com, POST /api/v1/public/vsl/progress, BM mig 609), which counts the plays; website visitors are anonymous
 * there and show only in the owner's 09:00 daily summary.
 *
 * The same tracker runs on bm.aumyai.com/call (aumy-bm-web src/lib/vsl-watch.ts): keep the two in step.
 *
 *   - A random session id per browser tab, in sessionStorage. No cookies, nothing else stored, no third parties.
 *   - One bit per second of the video really played (normal playback; seeking marks nothing). The server ORs the bits
 *     in, so a repeated beacon, a re-watch or a second tab never counts a second twice.
 *   - A beacon on play, every 15 s while playing, and on pause, end and leaving the page (fetch keepalive without
 *     credentials; when leaving the page in a browser without fetch keepalive, navigator.sendBeacon).
 *   - withVslSession(url): the booking link carries this tab's session id as ?vs=<id>, so a visitor who watched here
 *     and then books on bm.aumyai.com/call is known to have watched (only when the video was played here).
 *   - Only on the live sites (aumai.co.in, aumyai.com): local builds and previews send nothing.
 *   - Never throws and never blocks the player: a failed beacon is simply lost.
 *
 * Since 27 Dec 2026 the film on /basic counts with the same code (src/components/BasicFilm.js, page 'basic'), and stays
 * apart from this film's numbers: its own session id, its own page in BM, no VslWatch marks for Meta.
 */

const ENDPOINT = 'https://bm.aumyai.com/api/v1/public/vsl/progress';
const LIVE_HOSTS = ['aumai.co.in', 'www.aumai.co.in', 'aumyai.com', 'www.aumyai.com'];
const SESSION_KEY = 'aumy_vsl_session';
// One bit per started second, room for a 30-minute film (2026-12-18: the 15:24 English VSL; was 714 in 90 bytes).
// BM's API takes 225-byte bitmaps from its mig 676 release on: deploy BM's API first.
const SECONDS = 1800;
const BYTES = 225;
const EVERY_MS = 15000;
const VALID_ID = /^[A-Za-z0-9_-]{16,64}$/;

/**
 * The lead's own watch link (owner, 6 Dec 2026: "Send video" in BM): aumai.co.in/start?r=<ref>, where <ref> is their
 * personal booking-page reference (the same one as aumai.co.in/call/<ref>). The beacons carry it, so BM puts the plays
 * on that lead's name in Video watches instead of "Possibly". Only the shape is checked here; BM looks the reference up
 * and drops one it does not know (the play still counts, anonymously).
 */
const PERSONAL_REF = /^[A-Za-z0-9_-]{16,32}$/;
export function personalRef() {
  try {
    if (typeof window === 'undefined') return null;
    const r = new URLSearchParams(window.location.search).get('r');
    return r && PERSONAL_REF.test(r) ? r : null;
  } catch (e) { return null; }
}

function toBase64(a) {
  let s = '';
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return window.btoa(s);
}

function sessionId(create = true, key = SESSION_KEY) {
  try {
    const have = window.sessionStorage.getItem(key);
    if (have && VALID_ID.test(have)) return have;
    if (!create) return null;
    const a = new Uint8Array(16);
    window.crypto.getRandomValues(a);
    const id = toBase64(a).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    window.sessionStorage.setItem(key, id);
    return id;
  } catch (e) {
    return null; // sessionStorage blocked (some private modes): no beacons
  }
}

/** Another film's session id for this tab (made when there is none yet), or null. */
export const watchSession = (key) => sessionId(true, key);

/** A Meta cookie (_fbp / _fbc) set by the Aumy tag's pixel, or null. */
function metaCookie(name) {
  try {
    const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]+)'));
    return m ? decodeURIComponent(m[1]) : null;
  } catch (e) { return null; }
}

/**
 * VSL progress to Meta (owner, 4 Dec 2026: "Yes, add events + audience"): VslWatch25 / 50 / 75 / 90 / 100 through the Aumy pixel the
 * page's tag loaded, once per tab session each, with the event id BM's API uses for its server copy (vsl<pct>_<session>),
 * so Meta keeps one. Same code as BM's /call page (aumy-bm-web src/lib/vsl-watch.ts): keep the two in step. No pixel yet:
 * nothing is marked, the next beacon tries again. Marks are shares of the film served (11:40.8 = 700.8 s).
 */
// The film each language plays (BM API vslDurationS(lang) says the same): Hinglish VSL v4 (16 Dec 2026), 11:34.9;
// English the re-shoot, since 23 Dec 2026 v7 with the stock lines, since 24 Dec 2026 v8 with the three plan cards, since 30 Dec 2026 v10 without the stock and lab work lines, 15:28, since 1 Jan 2027 v11 = v10 + a 10-second scene of Kakatiya Dental's 2nd clinic at 8:37 (owner), 15:38.
const SERVED_DURATION_S = { hinglish: 694.9, english: 938 };
// 75 and 100 (owner, 23 Dec 2026: "vsl watch 25% 50% 75% and 100%", one ladder on every film page). VslWatch100 = the
// film finished: percent_watched 100, reached at 98% of its seconds really played (BM API vsl-watch.logic
// FILM_FINISHED_PCT, the same on BM's pages); the last beacon goes on the video's `ended`.
const MARKS = [25, 50, 75, 90, 100];
const REACH_PCT = { 100: 98 };
function firePixelMarks(id, watchedS, lang) {
  const durationS = SERVED_DURATION_S[lang] || SERVED_DURATION_S.hinglish;
  try {
    if (typeof window.fbq !== 'function') return;
    for (const pct of MARKS) {
      if (watchedS < (durationS * (REACH_PCT[pct] || pct)) / 100) continue;
      const key = 'aumy_vsl_mark_' + pct;
      if (window.sessionStorage.getItem(key) === id) continue;
      window.fbq('trackCustom', 'VslWatch' + pct, { percent_watched: pct, content_name: 'Aumy sales video' }, { eventID: 'vsl' + pct + '_' + id });
      window.sessionStorage.setItem(key, id);
    }
  } catch (e) { /* storage blocked or no pixel: BM's server copy (ad viewers) still counts */ }
}

/** The sales video: what trackVsl counts unless it is told another film. */
const SALES_FILM = { page: 'website', key: SESSION_KEY, ref: personalRef };

/**
 * Start counting one <video>. lang: 'hinglish' | 'english'. Returns the stop function.
 * film: another film than the sales video: { page, key, ref } = its page in BM, its session key, and whose seconds they are
 * (asked at every beacon). It sends the film's own length and nothing for Meta.
 */
export function trackVsl(video, lang, film = SALES_FILM) {
  if (typeof window === 'undefined' || !video || !window.fetch || !LIVE_HOSTS.includes(window.location.hostname)) return () => undefined;
  const bits = new Uint8Array(BYTES);
  let last = null; // the last position counted from; null while seeking
  let played = false;
  let timer = null;

  const count = (to) => {
    if (last === null || video.seeking) { last = to; return; }
    const from = last;
    last = to;
    // Normal playback moves forward by a fraction of a second per timeupdate (a little more in a busy tab, or at 2x).
    if (to < from || to - from > 3 * Math.max(1, video.playbackRate || 1)) return;
    for (let s = Math.floor(from); s <= Math.min(SECONDS - 1, Math.floor(to)); s++) bits[s >> 3] |= 1 << (s & 7);
  };

  const send = (viaBeacon) => {
    const id = sessionId(true, film.key);
    if (!id) return;
    let watched = 0;
    for (let i = 0; i < bits.length; i++) { let v = bits[i]; while (v) { v &= v - 1; watched++; } }
    const sales = film === SALES_FILM;
    if (sales) firePixelMarks(id, watched, lang);
    const body = JSON.stringify({
      session_id: id, ref: film.ref(), page: film.page, lang,
      position_s: Math.min(SECONDS, Math.max(0, Math.round((video.currentTime || 0) * 10) / 10)),
      watched_s: watched, bits: toBase64(bits),
      // Meta's browser ids (owner, 4 Dec 2026): BM's server copy of a VSL mark carries the same ones as the pixel's.
      ...(sales ? { fbp: metaCookie('_fbp'), fbc: metaCookie('_fbc') } : { length_s: Number.isFinite(video.duration) ? Math.round(video.duration * 10) / 10 : null }),
    });
    // text/plain: no CORS preflight. keepalive survives the page closing; credentials 'omit' sends no cookies.
    // Leaving the page in a browser without fetch keepalive (older Firefox): sendBeacon, which survives the unload.
    try {
      if (viaBeacon && navigator.sendBeacon && !('keepalive' in window.Request.prototype)) { navigator.sendBeacon(ENDPOINT, body); return; }
      window.fetch(ENDPOINT, { method: 'POST', body, headers: { 'Content-Type': 'text/plain' }, keepalive: true, mode: 'cors', credentials: 'omit' }).catch(() => undefined);
    } catch (e) { /* a lost beacon is fine */ }
  };

  const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };
  const onPlay = () => {
    played = true;
    last = video.currentTime || 0;
    send(false);
    stopTimer();
    timer = setInterval(() => { if (!video.paused) { count(video.currentTime || 0); send(false); } }, EVERY_MS);
  };
  const onTime = () => { if (!video.paused) count(video.currentTime || 0); };
  const onSeeking = () => { last = null; };
  const onSeeked = () => { last = video.currentTime || 0; };
  const onStop = () => { count(video.currentTime || 0); stopTimer(); if (played) send(false); };
  const onLeave = () => { if (played) { count(video.currentTime || 0); send(true); } };
  const onHidden = () => { if (document.visibilityState === 'hidden') onLeave(); };

  video.addEventListener('play', onPlay);
  video.addEventListener('timeupdate', onTime);
  video.addEventListener('seeking', onSeeking);
  video.addEventListener('seeked', onSeeked);
  video.addEventListener('pause', onStop);
  video.addEventListener('ended', onStop);
  window.addEventListener('pagehide', onLeave);
  document.addEventListener('visibilitychange', onHidden);

  return () => {
    video.removeEventListener('play', onPlay);
    video.removeEventListener('timeupdate', onTime);
    video.removeEventListener('seeking', onSeeking);
    video.removeEventListener('seeked', onSeeked);
    video.removeEventListener('pause', onStop);
    video.removeEventListener('ended', onStop);
    window.removeEventListener('pagehide', onLeave);
    document.removeEventListener('visibilitychange', onHidden);
    stopTimer();
    if (played) { count(video.currentTime || 0); send(true); }
  };
}

/**
 * A link to the booking page (https://aumai.co.in/call…, since 4 Dec 2026; the older https://bm.aumyai.com/call… too) with this tab's watch session as ?vs=<id>, when the video was
 * played here; any other URL, or no play, comes back unchanged.
 */
export function withVslSession(url) {
  try {
    if (typeof window === 'undefined' || typeof url !== 'string' || !/^https:\/\/(aumai\.co\.in|bm\.aumyai\.com)\/call(\/|$|\?)/.test(url)) return url;
    const id = sessionId(false);
    if (!id) return url;
    const u = new URL(url);
    u.searchParams.set('vs', id);
    return u.toString();
  } catch (e) {
    return url;
  }
}
