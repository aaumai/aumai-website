/**
 * The ad's names, kept while a visitor looks around (28 Dec 2026, with the menu on the film pages). An ad opens /basic with
 * them on the address (utm_*, ad_id, adset_id, campaign_id), and the main button reads them from there, so the sign-up is
 * known to come from that ad. Someone who opens Pricing and comes back by a link has them no more: then they are put back.
 *
 *   - For this tab only (sessionStorage): a new visit starts clean, and a newer ad always wins.
 *   - Never the click id: Meta's own cookie holds it, with the time of the click (src/lib/metaBrowserIds.js).
 *   - Call it before anything reads the address. Never throws: without storage the page works as before.
 */
const KEY = 'aumy_ad_tags';
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'campaign_id', 'adset_id', 'ad_id'];

export function keepAdTags() {
  try {
    const u = new URL(window.location.href);
    const here = TAGS.filter((k) => u.searchParams.get(k));
    if (here.length) {
      sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(here.map((k) => [k, u.searchParams.get(k).slice(0, 200)]))));
      return;
    }
    // A new ad click whose link has no names of its own must not get the last ad's.
    if (u.searchParams.get('fbclid')) { sessionStorage.removeItem(KEY); return; }
    const kept = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!kept) return;
    TAGS.forEach((k) => { if (typeof kept[k] === 'string' && kept[k]) u.searchParams.set(k, kept[k]); });
    window.history.replaceState(window.history.state, '', `${u.pathname}${u.search}${u.hash}`);
  } catch (e) { /* storage blocked or an old browser */ }
}
