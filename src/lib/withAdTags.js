/** Everything on this page's address (the ad's click id and utm tags) goes along to `url`, so a sign-up is matched to its ad. */
export function withAdTags(url) {
  if (typeof window === 'undefined') return url;
  const u = new URL(url, window.location.origin);
  new URLSearchParams(window.location.search).forEach((v, k) => { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
  return u.toString();
}
