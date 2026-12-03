/**
 * What this browser carries for Meta, sent with the call form (owner, 3 Dec 2026: "capture fbclid, _fbc, _fbp, client
 * IP and user agent at form submit"). The site backend adds the IP and user agent from the request and forwards
 * everything to BM, which puts the same ids on every later Meta event for this person (Lead, Schedule, MeetingHeld,
 * Purchase).
 *
 *   fbc / fbp  the Meta pixel's _fbc / _fbp cookies (the Aumy tag in index.html boots the pixel), else the copies the
 *              tag keeps in localStorage aumy_attr
 *   fbclid     the ad click id the tag saw on landing (the server builds fb.1.<ms>.<fbclid> only when there is no _fbc)
 *   anon_id    the tag's browser id (localStorage aumy_anon), the pixel's external_id
 *
 * Never throws: blocked cookies or storage must never stop the form.
 */
function cookie(name) {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]+)`));
    return m ? decodeURIComponent(m[1]) : null;
  } catch (e) { return null; }
}

function stored(key) {
  try { return window.localStorage.getItem(key); } catch (e) { return null; }
}

export function metaBrowserIds() {
  if (typeof window === 'undefined') return {};
  let attr = {};
  try { attr = JSON.parse(stored('aumy_attr') || '{}') || {}; } catch (e) { attr = {}; }
  let urlClid = null;
  try { urlClid = new URLSearchParams(window.location.search).get('fbclid'); } catch (e) { urlClid = null; }
  const out = {};
  const fbc = cookie('_fbc') || attr.fbc;
  const fbp = cookie('_fbp') || attr.fbp;
  const fbclid = urlClid || attr.fbclid;
  const anon = stored('aumy_anon');
  if (fbc) out.fbc = String(fbc).slice(0, 500);
  if (fbp) out.fbp = String(fbp).slice(0, 200);
  if (fbclid) out.fbclid = String(fbclid).slice(0, 500);
  if (anon) out.anon_id = String(anon).slice(0, 80);
  return out;
}
