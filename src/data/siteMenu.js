/**
 * The site's menu: the plain links, in order, and the way in for clinics already on Aumy. Read by the header of every page
 * (src/components/Header.js) and by the header of the film pages (src/components/FilmPageHeader.js), so both are always the
 * same. The Business Manager site keeps a copy for aumai.co.in/call (aumy-bm-web src/components/site-chrome.tsx NAV_ITEMS):
 * change one here, change it there the same day.
 *
 * "How it works" left the menu on 2026-12-03 (owner: no how-it-works or feature pages on the site), and so did "Watch demos"
 * (/demos taken down, 301 to home) and the masterclass (owner 3 Dec 2026: "Stop the masterclass … we focus only on Aumy"; the
 * page stays live for members, unlinked). Services = dental ads, dental websites and dental SEO on one page (owner
 * 2026-11-05). Pricing is in since 2026-12-24 (owner: "we should be transparent").
 */
export const NAV_ITEMS = [
  { path: '/pricing', label: 'Pricing' },
  { path: '/services', label: 'Services' },
  { path: '/contact', label: 'Contact' },
];

// Clinics already on Aumy sign in to the app (owner 22 Nov 2026).
export const LOGIN = { href: 'https://aumy.aumai.co.in/login', label: 'Log in' };
