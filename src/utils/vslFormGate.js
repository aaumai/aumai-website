/**
 * The 30% rule for the booking forward on aumai.co.in (owner, 28 Dec 2026: "we should show option to fill the form only to those
 * who watch atleast 30% of the vsl"). A visitor who has not really played 30% of the sales video does not get the "Book a call
 * with Jayesh" button here; they get a line and the Aumy Basic WhatsApp link instead (VslGatedCta.js).
 *
 * The BM call page keeps the same rule (aumy-bm-web src/lib/vsl-form-gate.ts): keep the two in step.
 *
 *   - watchShare: unique whole seconds really played / the film's REAL length (video.duration, never a constant).
 *   - watchMeter: counts the unique whole seconds played at normal speed (playbackRate 1). A seek counts nothing, and so
 *     does a jump of more than 3 s between two readings. Listeners only: it never pauses, seeks or sends anything.
 *   - the pass is kept for this tab (sessionStorage), so a reload does not hide the button again. Other components hear
 *     about a new pass through a window event (onFormGatePass).
 *
 * The beacons (utils/vslWatch.js) are a separate thing and are not changed by this rule.
 */

/** The share of the film that opens the booking button. */
export const FORM_GATE_SHARE = 0.3;
const PASS_KEY = 'aumy_vsl_form_pass';
const PASS_EVENT = 'aumy-vsl-form-pass';
/** More than this many film seconds between two readings is a seek or a stall, not watching. */
const MAX_JUMP_S = 3;

/** Unique seconds / the film's real length, 0..1. 0 while the length is not known yet (NaN, 0, Infinity). */
export function watchShare(uniqueSeconds, durationS) {
  if (!Number.isFinite(durationS) || durationS <= 0 || !Number.isFinite(uniqueSeconds) || uniqueSeconds <= 0) return 0;
  return Math.min(1, uniqueSeconds / durationS);
}

/** True at 30% and above. */
export function formGatePasses(share) {
  return share >= FORM_GATE_SHARE;
}

/** Whether this tab has passed the rule (a reload keeps it). False when storage is blocked or on the server. */
export function formGatePassedInTab() {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(PASS_KEY) === '1';
  } catch (e) {
    return false;
  }
}

/** Records the pass for this tab and tells the listeners on the page. Storage blocked: the pass lasts this view only. */
export function rememberFormGatePass() {
  try {
    window.sessionStorage.setItem(PASS_KEY, '1');
  } catch (e) { /* storage blocked */ }
  try {
    window.dispatchEvent(new Event(PASS_EVENT));
  } catch (e) { /* no window */ }
}

/** Calls cb when this tab passes the rule. Returns the function that stops listening. */
export function onFormGatePass(cb) {
  window.addEventListener(PASS_EVENT, cb);
  return () => window.removeEventListener(PASS_EVENT, cb);
}

/**
 * Counts the unique whole seconds of the film really played and reports the share at each reading.
 * Returns the stop function. Listeners only: the player is never changed.
 */
export function watchMeter(video, onShare) {
  const seen = new Set();
  // The last position read while playing normally; null while seeking, paused or not started.
  let last = null;

  const step = () => {
    const to = video.currentTime || 0;
    const from = last;
    last = to;
    if (from === null || video.paused || video.seeking || video.playbackRate !== 1) return;
    if (to < from || to - from > MAX_JUMP_S) return;
    for (let s = Math.floor(from); s <= Math.floor(to); s++) seen.add(s);
    onShare(watchShare(seen.size, video.duration));
  };
  const restart = () => { last = video.currentTime || 0; };
  const onSeeking = () => { last = null; };
  const onPause = () => { last = null; };

  video.addEventListener('play', restart);
  video.addEventListener('seeked', restart);
  video.addEventListener('seeking', onSeeking);
  video.addEventListener('pause', onPause);
  video.addEventListener('ended', onPause);
  video.addEventListener('timeupdate', step);
  return () => {
    video.removeEventListener('play', restart);
    video.removeEventListener('seeked', restart);
    video.removeEventListener('seeking', onSeeking);
    video.removeEventListener('pause', onPause);
    video.removeEventListener('ended', onPause);
    video.removeEventListener('timeupdate', step);
  };
}
