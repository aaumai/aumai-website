/**
 * Shared words from the previous home (outcomes as a service, owner 2026-10-22) that other pages still use:
 * HERO and FINAL (the calls to action on /revenue-generator), HOW (the five steps on /revenue-generator and
 * /about, src/components/HowWeWork.js), the footer, the share image and the logo.
 *
 * The HOME page itself moved to src/data/homeOneProduct.js (owner 2026-11-02: Aumy as ONE product, "very very
 * clear"); its PAIN / VS / 4C / strategies / KPIs / FIT / masterclass sections are in git history before that
 * change. ORG_DESCRIPTION and PRODUCT_DESCRIPTION are re-exported from there, so the search data matches the home.
 *
 * `module.exports` on purpose: prerender.js is plain Node and require()s it.
 */

const WHATSAPP_LINK = 'https://wa.me/918007189868?text=' + encodeURIComponent("Hi, I'd like a free audit of my dental clinic.");

// Hero words are the owner's, approved exactly (2026-10-22): the H1, the six "Every…" lines, the close line.
// H1 back to "Stop losing patients." (owner 2026-10-22: "short and powerful"); "dental clinic" stays in the
// eyebrow, the title and the meta for SEO.
const HERO = {
  eyebrow: 'For dental clinic owners · India',
  // Not rendered anywhere today. "Stop losing patients." is retired (owner 23 Dec 2026, the canonical block).
  title: 'Stress-free dentistry.',
  every: [
    'Every new enquiry, answered.',
    'Every appointment, confirmed.',
    'Every patient who missed one, rebooked.',
    'Every “I’ll let you know”, followed up.',
    'Every treatment left half-done, finished.',
    'Every patient who hasn’t come back in a year, invited back.',
  ],
  close: 'We make sure of it.',
  primary: { label: 'Get a free clinic audit', to: '/growth-audit' },
  whatsapp: { label: 'WhatsApp us · 80071 89868', href: WHATSAPP_LINK },
  // Not rendered anywhere today; kept in line with the approved proof list (src/data/proof.js, 22 Nov 2026).
  proofNumber: '2 in 3',
  proofText: 'of The Sterling Dental Clinic’s patients, Delhi, answered their appointment reminder on WhatsApp (906 of 1,354, 67%, 23 Oct–21 Nov 2026).',
};



// "How we work with your dental clinic" (HOW, five steps with examples) left on 2026-12-03 (owner: no how-it-works
// walkthroughs on the site); in git history.

const FINAL = {
  titleA: 'Find out where your clinic is losing patients.',
  titleB: 'Free.',
  sub: 'Tell us your clinic and city. Within 24 hours your audit reaches you on WhatsApp, prepared and checked by a person. No obligation.',
  primary: { label: 'Get my free clinic audit', to: '/growth-audit' },
  whatsapp: { label: 'WhatsApp 80071 89868', href: WHATSAPP_LINK },
  modulesLead: 'Prefer to start with one piece?',
  modulesLink: { label: 'See the modules →', to: '/modules' },
};

// Footer column (site-wide): the module pages, linked in outcome words, no product names (owner 2026-10-22).
const FOOTER_OUTCOMES = [
  { to: '/modules/whatsapp-ai-receptionist-for-dentists', label: 'Every WhatsApp answered' },
  { to: '/modules/ai-voice-receptionist-for-dentists', label: 'Every call answered' },
  { to: '/modules/dental-patient-follow-up', label: 'Every patient followed up' },
  { to: '/modules/dental-clinic-management-software', label: 'AI dental practice management' },
  { to: '/modules', label: 'AI dental clinic software' },
];
// One product (owner 2026-11-02).
// The home hero's headline and sub (owner 2026-12-03, afternoon: "Stress-free dentistry." + the 4C method line).
// Since 20 Dec 2026 the hero is "Stress-free dentistry." + "Get your best hours back." + the systems line; the footer keeps this.
// 23 Dec 2026 (owner, the canonical block): the 4C method line is retired; the footer says what Aumy is (OFFER.sub, shortened).
const FOOTER_TAGLINE = 'Stress-free dentistry. Aumy is your clinic software, CRM, marketing engine and AI front desk in one.';

// The share image (used by /about, /revenue-generator and others). The HOME's title and description are in
// src/data/homeOneProduct.js (SEO) since 2026-11-02.
const SEO = {
  // title/description: not used by any page today (only shareImage is); kept in line with the canonical block (23 Dec 2026).
  title: 'Stress-Free Dentistry. Get Your Best Hours Back | Aumy',
  description: 'Stress-free dentistry. Get your best hours back. Aumy is your clinic software, CRM, marketing engine and AI front desk in one. Your team steps in only when a person is really needed.',
  // Social share card (1200×630) with the home headline (2026-12-02; the earlier "Run your clinic without the stress"
  // and "Stop losing patients" cards stay in public/og for old shares).
  // 20 Dec 2026 (owner): the card carries "Stress-free dentistry." + "Get your best hours back."
  shareImage: '/og/aumy-best-hours-back-1200x630.png',
  shareTitle: 'Stress-free dentistry. Get your best hours back. | Aumy for dental clinics',
};

// Hidden search data (JSON-LD, llms.txt): one product, no price (owner 2026-11-02), from the home's own file.
// public/index.html carries a typed copy of ORG_DESCRIPTION (it cannot require this file).
const { ORG_DESCRIPTION, PRODUCT_DESCRIPTION } = require('./homeOneProduct');
// The square logo for search results: the transparent Aumy waves logo (navy), the only Aumy logo since 2026-10-22.
const LOGO_URL = '/aumy-logo-512.png';

module.exports = {
  WHATSAPP_LINK, HERO, FINAL, FOOTER_OUTCOMES, FOOTER_TAGLINE, SEO, ORG_DESCRIPTION, PRODUCT_DESCRIPTION, LOGO_URL,
};
