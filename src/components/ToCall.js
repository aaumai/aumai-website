import { useEffect } from 'react';

/**
 * /start and /apply are the booking page now (owner, 7 Dec 2026: "lets have one page"): aumai.co.in/call, with its one
 * form. Everything on the URL goes along (the ad's ids and fbclid); ?r=<ref> opens that person's own page. A direct visit
 * never gets here: scripts/prerender.js writes the same forward as a tiny HTML file, so an ad click does not load the site.
 */
export default function ToCall() {
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const r = q.get('r');
    const own = r && /^[A-Za-z0-9_-]{16,32}$/.test(r);
    if (own) q.delete('r');
    const s = q.toString();
    window.location.replace(`/call${own ? `/${r}` : ''}${s ? `?${s}` : ''}`);
  }, []);
  return null;
}
