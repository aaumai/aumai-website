/**
 * Generate robots.txt and sitemap.xml for the market being built.
 *
 * WHY THIS EXISTS
 * ---------------
 * `public/` is copied verbatim into every build, and it holds an India
 * robots.txt + sitemap.xml. The US build (REACT_APP_MARKET=us -> aumyai.com)
 * therefore shipped a robots.txt pointing Google at
 * `https://aumai.co.in/sitemap.xml` and a sitemap listing only India URLs.
 *
 * A sitemap on one host that lists another host's URLs is ignored — the US
 * site was telling Google "my pages are somewhere else", so aumyai.com had no
 * sitemap of its own and /business-manager was not submitted anywhere.
 *
 * Running after the build (and after prerender) means these overwrite whatever
 * came from public/, so each host gets its own correct pair.
 *
 * Also emits llms.txt: an increasing share of buyer research now happens
 * through AI assistants, and a short plain-text summary is the one format they
 * all read cheaply.
 */
const fs = require('fs');
const path = require('path');
const { growthPosts } = require('../src/data/growthPosts');
const { CALCULATORS } = require('../src/data/calculators');
// The home words and, since 2026-12-03 (owner: no feature lists anywhere on the site), the outcome block and the outcome
// pages that replaced the module and feature pages (same URLs).
const HOME = require('../src/data/homeOneProduct');
const { OFFER, OUTCOME } = require('../src/data/offer');
// The public plans (owner 2026-12-24): the one copy of the prices.
const PRICE = require('../src/data/pricing');
const OUT = require('../src/data/outcomePages');
// The How to Run Your Clinic video series: hub + one page per live episode (src/data/runYourClinic.js).
const RYC = require('../src/data/runYourClinic');
// /services (owner 2026-11-05): dental ads, websites and SEO on one page (src/data/services.js).
const SVCS = require('../src/data/services');
// Pages hidden for now (owner 2026-11-06): kept out of sitemap.xml and llms.txt.
const VIS = require('../src/data/visibility');
// New onboardings are paused (owner 2026-12-29): /waitlist and one line in llms.txt, only while the switch is on.
const PAUSED = require('../src/data/onboardingPaused');

const BUILD = path.join(__dirname, '..', 'build');
const MARKET = process.env.REACT_APP_MARKET || 'in';
const ORIGIN = MARKET === 'us' ? 'https://aumyai.com' : 'https://aumai.co.in';
const TODAY = new Date().toISOString().slice(0, 10);

// priority/changefreq reflect real intent: the pages that convert or change
// often rank first in our own crawl budget.
const SITEMAPS = {
  // Dental-growth pages only. The legacy engineering/consulting pages
  // (/case-studies, /insights, /engineering-partner, /aumy; /services is the
  // dental services page since 2026-11-05 and is IN)
  // stay routable but are deliberately kept out of the sitemap — the public
  // identity of aumai.co.in is dental clinic growth, nothing else. /about is
  // IN since 2026-09-26: it is now the founder's dental story, not the old
  // engineering-partner page.
  in: [
    ['/', 1.0, 'weekly'],
    ['/ai-dental-software-india', 1.0, 'monthly'],
    ['/leak-calculator', 0.9, 'monthly'],
    ['/switch', 0.9, 'monthly'],
    ['/missed-call-calculator', 0.8, 'monthly'],
    ...CALCULATORS.map((c) => [`/${c.slug}`, 0.8, 'monthly']),
    ['/pricing', 0.9, 'monthly'],
    ['/growth-audit', 0.9, 'weekly'],
    ['/4c-scorecard', 0.9, 'monthly'],
    // /masterclass left the sitemap (owner 3 Dec 2026: "Stop the masterclass … we focus only on Aumy"; the page stays live for members, unlinked).
    // Clinic websites built for search (owner 2026-10-19). /websites only redirects here.
    ['/clinic-websites', 0.9, 'monthly'],
    // Services (owner 2026-10-23), under "Product & services" in the header.
    [SVCS.PATH, 0.9, 'monthly'],
    ['/dental-seo', 0.9, 'monthly'],
    ['/dental-ads', 0.9, 'monthly'],
    ['/managed-follow-ups', 0.9, 'monthly'],
    ['/modules', 0.9, 'monthly'],
    ...OUT.OUTCOME_PAGES.filter((p) => p.path.startsWith('/modules/')).map((p) => [p.path, 0.8, 'monthly']),
    ['/ai-receptionist', 0.9, 'monthly'],
    ['/whatsapp-automation-for-clinics', 0.9, 'monthly'],
    // The two search themes (owner 2026-09-18).
    ['/growth', 0.8, 'weekly'],
    ['/podcast', 0.7, 'monthly'],
    [RYC.HUB_PATH, 0.8, 'weekly'],
    ...RYC.liveEpisodes().map((ep) => [RYC.episodePath(ep), 0.7, 'monthly', ep.uploadDate]),
    // Articles carry their real publish date (or the date of a substantive
    // update, `updated`) as lastmod — honest signals beat a blanket
    // "everything changed today".
    ...growthPosts.map((p) => [`/growth/${p.slug}`, 0.7, 'monthly', p.updated || p.date]),
    ['/nabh-dental-clinic-software', 0.8, 'monthly'],
    ['/compliance', 0.7, 'monthly'],
    ['/about', 0.6, 'monthly'],
    ['/contact', 0.5, 'yearly'],
    ...(PAUSED.ONBOARDING_PAUSED ? [[PAUSED.PATH, 0.5, 'monthly']] : []),
    ['/privacy', 0.2, 'yearly'],
    ['/terms', 0.2, 'yearly'],
  ],
  us: [
    // The US pages were taken down on 2026-12-03 (owner): only the legal pages stay on aumyai.com.
    ['/privacy', 0.2, 'yearly'],
    ['/terms', 0.2, 'yearly'],
  ],
};

const urls = (SITEMAPS[MARKET] || SITEMAPS.in).filter(([p]) => VIS.showLink(p));

const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      ([loc, priority, changefreq, lastmod]) =>
        `  <url>\n` +
        `    <loc>${ORIGIN}${loc}</loc>\n` +
        `    <lastmod>${lastmod || TODAY}</lastmod>\n` +
        `    <changefreq>${changefreq}</changefreq>\n` +
        `    <priority>${priority.toFixed(1)}</priority>\n` +
        `  </url>\n`
    )
    .join('') +
  `</urlset>\n`;

fs.writeFileSync(path.join(BUILD, 'sitemap.xml'), sitemap);

// A sitemap INDEX at a second address (owner 17 Nov 2026). Google Search Console showed
// "Sitemap could not be read" for /sitemap.xml for days, yet Google never requested the file
// (14 days of nginx logs; Bing and GPTBot read it daily) — a failure state stuck on that one
// address. The index points at the same sitemap.xml, so there is still one list of pages; it
// just gives Search Console a fresh address to read. Both are declared in robots.txt.
const sitemapIndex =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  `  <sitemap>\n` +
  `    <loc>${ORIGIN}/sitemap.xml</loc>\n` +
  `    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n` +
  `  </sitemap>\n` +
  `</sitemapindex>\n`;
fs.writeFileSync(path.join(BUILD, 'sitemap-index.xml'), sitemapIndex);

// Explicitly allow the AI crawlers by name. Several of them ignore a bare
// `User-agent: *` when deciding whether training/citation access was granted,
// and being cited by an assistant is now a real referral channel for us.
const robots =
  `# ${ORIGIN}\n` +
  `User-agent: *\n` +
  `Allow: /\n` +
  `\n` +
  `# AI assistants — allowed deliberately: being quoted in an answer is a\n` +
  `# referral channel, not a leak. Nothing here is private.\n` +
  ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot']
    .map((ua) => `User-agent: ${ua}\nAllow: /\n`)
    .join('') +
  `\n` +
  `Sitemap: ${ORIGIN}/sitemap.xml\n` +
  `Sitemap: ${ORIGIN}/sitemap-index.xml\n`;

fs.writeFileSync(path.join(BUILD, 'robots.txt'), robots);

// llms.txt — a short, plain-text description of what this site is, for AI
// assistants that fetch it. Kept factual and free of marketing adjectives:
// an assistant summarising us should get the same facts a human would.
const LLMS = {
  // Rewritten 2026-12-03 (owner: "I dont want our feature list to be on the website, for that they call us"; "our
  // competitors get what exactly our product does"): the outcome, the proof and the call. No feature or module lists.
  in: `# AUM AI — Aumy for dental clinics (India)
Last updated: 2026-12-23

> ${HOME.PRODUCT_DESCRIPTION} Made by AUM AI, Pune, for owners of established dental practices.

## ${OFFER.headline} ${OFFER.subhead}
${HOME.HERO.eyebrow}. ${OFFER.sub}
- What it covers: ${OFFER.heroChips.join(' · ')}
- ${OFFER.fit}
${OUTCOME.line} ${OUTCOME.sub}
- ${OFFER.guarantee.short}
- ${OFFER.proof}
- ${OFFER.scarcity} ${OFFER.price}
- For clinics on Aumy, our team also runs dental websites, dental SEO and dental ads; never sold on their own.

## Key facts
${PAUSED.ONBOARDING_PAUSED ? `- ${PAUSED.LLMS_LINE}: ${ORIGIN}${PAUSED.PATH}\n` : ''}- Setup is done for the clinic.
- AUM AI is an NVIDIA Inception member.
- Founder: Jayesh Chaudhari — 18 years in healthcare technology; built Aumy after working closely with dental clinics in the USA, Dubai and India. ${ORIGIN}/about
- Category: AI dental clinic software, built in and for India (AAUMAI Healthcare Solution Private Limited, Pune).
- Patient data stays in India (AWS Mumbai). Security and compliance: ${ORIGIN}/compliance
- Pricing (${ORIGIN}/pricing): ${PRICE.SUMMARY}
- Used by dental clinics in New Delhi, Bengaluru, Hyderabad and Pune.

## Pages
- ${ORIGIN}/ — ${OFFER.headline} ${OFFER.subhead} ${OFFER.sub} Films from dental clinics on Aumy, the go-live guarantee and a call with Jayesh
${OUT.OUTCOME_PAGES.map((p) => `- ${ORIGIN}${p.path} — ${p.topic}: ${OUTCOME.line} A call with Jayesh`).join('\n')}
- ${ORIGIN}/call — book a call with Jayesh
- ${ORIGIN}/leak-calculator — 60-second check estimating what slips through the cracks in a stretched clinic: missed enquiries, no-shows and lapsed patients
- ${ORIGIN}/missed-call-calculator — calculator estimating what unanswered calls cost a dental clinic per month and year
${CALCULATORS.map((c) => `- ${ORIGIN}/${c.slug} — ${c.cardBlurb}`).join('\n')}
- ${ORIGIN}/growth-audit — free Clinic Audit: where work gets stuck in your clinic
- ${ORIGIN}${SVCS.PATH} — Services for dental clinics on Aumy: ${SVCS.SERVICES.map((s) => `${s.name} (${ORIGIN}${s.link ? s.link.to : `${SVCS.PATH}#${s.id}`})`).join('; ')}; quoted on a call with Jayesh
- ${ORIGIN}/dental-seo — Dental SEO (service, for clinics on Aumy)
- ${ORIGIN}/clinic-websites — Dental websites (service, for clinics on Aumy)${VIS.showLink('/dental-ads') ? `
- ${ORIGIN}/dental-ads — Dental implant ads on Meta and Google (service, for clinics on Aumy)` : ''}
- ${ORIGIN}/about — the founder, Jayesh Chaudhari, and why Aumy exists
- ${ORIGIN}/compliance — security and compliance: data isolation, encryption, AWS Mumbai residency, DPDP Act 2023 and ABDM readiness
- ${ORIGIN}/contact — talk to the Aumy team
- ${ORIGIN}/podcast — the Dental Growth podcast
- ${ORIGIN}/growth — Dental Practice Growth Hub: practical guides on missed calls, lead follow-up, care gaps and patient reactivation for Indian dental clinics
- ${ORIGIN}${RYC.HUB_PATH} — How to Run Your Clinic: a free video series for dental clinic owners, one system per episode and the one number that checks it
${RYC.liveEpisodes().map((ep) => `- ${ORIGIN}${RYC.episodePath(ep)} — Part ${ep.part}: ${ep.h1} (video with chapters, full text and scorecard)`).join('\n')}
## Dental practice growth guides (free, no sign-up, India-focused)
${growthPosts.map((p) => `- ${ORIGIN}/growth/${p.slug} — ${p.title.replace(/\s+/g, ' ')}`).join('\n')}
- ${ORIGIN}/downloads/dental-clinic-revenue-leak-checklist.pdf — printable one-page front-desk checklist for practice managers

## Contact
AAUMAI Healthcare Solution Private Limited, Sr. No. 78, Sasane Nagar, Lane 1, Hadapsar, Pune, Maharashtra 411028, India — jayesh.chaudhari@aumai.co.in
`,
  us: `# AUM AI Healthcare Technology LLC (United States)

> This site holds AUM AI Healthcare Technology LLC's legal pages. Aumy for dental clinics: https://aumai.co.in/

## Pages
- ${ORIGIN}/privacy — privacy policy
- ${ORIGIN}/terms — terms of service

## Contact
jayesh@aumyai.com
`,
};

fs.writeFileSync(path.join(BUILD, 'llms.txt'), LLMS[MARKET] || LLMS.in);

console.log(`seo-files: wrote robots.txt, sitemap.xml (${urls.length} urls) and llms.txt for ${ORIGIN}`);
