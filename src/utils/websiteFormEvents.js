/**
 * Meta events for the website form (/start, owner 5 Dec 2026), through the Aumy pixel (dataset 1610135677377646) the
 * page's tag loaded. BM's server sends the same events with the SAME event ids (aumy-bm-api website-form.logic.ts
 * websiteFormEventIds), so Meta keeps one of each:
 *
 *   Lead           every entry the server accepted            eventID lead_<base>
 *   QualifiedLead  owner or decision-maker Yes, 3–5 or 6+ chairs, starting This month   eventID qlead_<base>
 *
 * (LeadWatched50 is server only: BM sends it once per lead when they cross half the video.)
 * Never throws and never blocks the form: no pixel = nothing here, the server copies still count (ad clicks only).
 */

const AD_PARAMS = ['ad_id', 'adset_id', 'campaign_id'];
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

/** A random id for this entry's events: 22 URL-safe characters. */
export function newEventBase() {
  try {
    const a = new Uint8Array(16);
    window.crypto.getRandomValues(a);
    let s = '';
    for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
    return window.btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch (e) {
    return `wf${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  }
}

/** The same rule as BM's websiteFormQualifies. */
export function qualifies(form) {
  return form.decision_maker === 'yes' && (form.chairs === '3_5' || form.chairs === '6_plus') && form.timeline === 'this_month';
}

function cookie(name) {
  try {
    const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]+)`));
    return m ? decodeURIComponent(m[1]) : null;
  } catch (e) { return null; }
}

/**
 * What the ad's URL carried (the campaign's URL parameters: utm_* and ad_id / adset_id / campaign_id), the landing page
 * and whether the browser came from an ad click (an fbclid on the URL or the pixel's _fbc cookie).
 */
export function adFromUrl(eventBase) {
  const out = { utm: {}, landing_url: null, ad_click: false, event_base: eventBase };
  if (typeof window === 'undefined') return out;
  try {
    const q = new URLSearchParams(window.location.search);
    UTM_KEYS.forEach((k) => { const v = q.get(k); if (v) out.utm[k] = v.slice(0, 200); });
    AD_PARAMS.forEach((k) => { const v = q.get(k); if (v && /^\d{5,25}$/.test(v)) out[k] = v; });
    out.landing_url = `${window.location.origin}${window.location.pathname}`;
    out.ad_click = !!(q.get('fbclid') || cookie('_fbc'));
  } catch (e) { /* the form still goes */ }
  return out;
}

/** The browser copies of Lead (and QualifiedLead when the answers qualify). */
export function firePixelEvents(eventBase, isQualified) {
  try {
    if (typeof window.fbq !== 'function' || !eventBase) return false;
    window.fbq('track', 'Lead', { content_name: 'Website form' }, { eventID: `lead_${eventBase}` });
    if (isQualified) window.fbq('trackCustom', 'QualifiedLead', { content_name: 'Website form' }, { eventID: `qlead_${eventBase}` });
    return true;
  } catch (e) {
    return false;
  }
}
