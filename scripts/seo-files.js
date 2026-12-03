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
const ADS = require('../src/data/aiDentalSoftwareIndia');
const POS = require('../src/data/positioning');
// The five "How we work" steps (src/data/homeOutcomes.js HOW) and, since 2026-11-02, the one-product home words.
const HO = require('../src/data/homeOutcomes');
const HOME = require('../src/data/homeOneProduct');
// One page per module (/modules/<id>), same list the React pages and prerender read.
const MODS = require('../src/data/modules');
// The How to Run Your Clinic video series: hub + one page per live episode (src/data/runYourClinic.js).
const RYC = require('../src/data/runYourClinic');
const NABH = require('../src/data/nabh');
// /services (owner 2026-11-05): dental ads, websites and SEO on one page (src/data/services.js).
const SVCS = require('../src/data/services');
// Pages hidden for now (owner 2026-11-06): kept out of sitemap.xml and llms.txt.
const VIS = require('../src/data/visibility');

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
    ['/revenue-generator', 0.9, 'weekly'],
    ['/demos', 0.9, 'weekly'],
    ['/growth-audit', 0.9, 'weekly'],
    ['/apply', 0.8, 'monthly'],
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
    ...MODS.PAGES.map((p) => [`/modules/${p.id}`, 0.8, 'monthly']),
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
    ['/platform-partner', 0.7, 'monthly'],
    ['/facebook-instagram', 0.6, 'monthly'],
    [NABH.PATH, 0.8, 'monthly'],
    ['/compliance', 0.7, 'monthly'],
    ['/about', 0.6, 'monthly'],
    ['/contact', 0.5, 'yearly'],
    ['/privacy', 0.2, 'yearly'],
    ['/terms', 0.2, 'yearly'],
  ],
  us: [
    ['/', 1.0, 'weekly'],
    ['/business-manager', 0.9, 'weekly'],
    ['/leak-calculator', 0.9, 'monthly'],
    ['/switch', 0.9, 'monthly'],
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
  in: `# AUM AI — Aumy for dental clinics (India)
Last updated: 2026-12-02

> ${HOME.PRODUCT_DESCRIPTION} Made by AUM AI, Pune, for owners of established dental practices. ${POS.LD_SUFFIX}

## ${HOME.HERO.title} ${HOME.HERO.sub}
${HOME.HERO.does.map((t) => `- ${t}`).join('\n')}
- For clinics on Aumy, our team also sets up the clinic's Google profile and website and gives it a dental ads plan; never sold on their own.

## How AUM AI works with a clinic
${HO.HOW.steps.map((st, i) => `${i + 1}. ${st.title} ${st.body}`).join('\n')}

## Key facts
- Setup and data migration are done for you; a named Aumy contact supports the clinic after go-live.
- Works alongside existing practice software — no rip-and-replace. FHIR R4 sync or guided import.
- Clinics can also sign up in the Aumy app (App Store / Google Play). Data encrypted in transit and at rest, role-based access.
- AUM AI is an NVIDIA Inception member.
- Founder: Jayesh Chaudhari — 18 years in healthcare technology (clinic workflows, revenue cycle, compliance, interoperability, AI); built Aumy after working closely with dental clinics in the USA, Dubai and India. https://aumai.co.in/about
- Category: AI dental software / dental practice management software, built in and for India (AUM AI Healthcare Solutions, Pune).
- Languages: the AI replies in English, Hindi, Marathi and more, switching with the patient.
- Patient database on AWS Mumbai (ap-south-1); clinical records on FHIR R4.
- Each clinic gets its plan on a call with Jayesh (${ORIGIN}/apply); there is no public price list. A free clinic audit is also available (${ORIGIN}/growth-audit).
- Used by dental clinics in New Delhi, Bengaluru, Hyderabad and Pune.

## Pages
- ${ORIGIN}/ — Automate your clinic operations: Aumy for dental clinics (every call and WhatsApp answered 24/7, every appointment reminded and confirmed, every follow-up sent; the team just approves; live in 14 days or the setup fee back), the Aumy video, films from dental clinics on Aumy, and the 40-minute call with Jayesh
- ${ORIGIN}/ai-dental-software-india — AI dental software in India: what it is, what Aumy's AI does in a dental clinic, how it compares with traditional dental software, how to choose, and FAQs
- ${ORIGIN}/leak-calculator — 60-second check estimating what slips through the cracks in a stretched clinic: missed enquiries, no-shows and lapsed patients
- ${ORIGIN}/switch — moving from your current dental software: Aumy syncs with any PMS from day one and migrates the full history (patients, appointments, treatments, notes, images), no downtime
- ${ORIGIN}/missed-call-calculator — calculator estimating what unanswered calls cost a dental clinic per month and year
${CALCULATORS.map((c) => `- ${ORIGIN}/${c.slug} — ${c.cardBlurb}`).join('\n')}
- ${ORIGIN}/revenue-generator — how Aumy works in a dental clinic: the three steps in order (step 1 with films of the AI receptionist on WhatsApp, the AI receptionist on calls and every follow-up), an example day, the five setup steps, and the call with Jayesh
- ${ORIGIN}/growth-audit — free Clinic Audit: where work gets stuck in your clinic
- ${ORIGIN}/modules — Aumy is one product: the base plan, Clinic OS + Automated Patient Journey (dental clinic operating system, AI clinical documentation with Aumy Scribe, and every patient follow-up), plus two add-ons, the WhatsApp AI receptionist and the Voice AI receptionist
${MODS.PAGES.map((p) => `- ${ORIGIN}/modules/${p.id} — ${p.short}: ${p.title}${p.addonOf ? ` (add-on to ${p.addonOf})` : ""}. ${p.card}`).join('\n')}
- ${ORIGIN}${SVCS.PATH} — Services for established dental clinics, on one page: ${SVCS.SERVICES.map((s) => `${s.name} (${s.short}; ${ORIGIN}${s.link ? s.link.to : `${SVCS.PATH}#${s.id}`})`).join('; ')}. ${VIS.adsText('Ad budget paid by the clinic directly to Meta and Google; ', '')}work: The Sterling Dental Clinic (website and SEO) and Dr Rajat Sachdeva's dental implant clinic (website and SEO), both in Delhi; quoted on a call with Jayesh
- ${ORIGIN}/dental-seo — Dental SEO for international patients (service): pages overseas patients search for (treatment plus "in Delhi/India", costs, short-stay timelines, the doctor's credentials), Google Business Profile looked after every week (posts, review replies, photos), new articles on a fixed day, rankings kept on a redesign, and a monthly Search Console report by country; work: The Sterling Dental Clinic, New Delhi
- ${ORIGIN}/clinic-websites — Dental websites (service): clinic websites built for SEO and international patients: treatment, area and dental-tourism pages, weekly blogs, technical SEO and redirects that keep old rankings; case study: sterlingdentalclinic.com${VIS.showLink('/dental-ads') ? `
- ${ORIGIN}/dental-ads — Dental implant ads, Meta and Google (service): implant ads only, for implant patients from the clinic’s city, from across India and from abroad (dental tourism: NRIs and international patients), judged by booked consultations rather than leads, with every enquiry answered and followed up in Aumy; monthly report on spend, enquiries, booked visits and cost per booked visit` : ''}
- ${ORIGIN}/managed-follow-ups — Managed patient follow-ups (service): we run a dental clinic's follow-ups for it — new enquiries (lead nurturing), appointment reminders, missed visits, advised treatment (treatment acceptance), check-ups, unfinished treatment and Google reviews — by WhatsApp, or WhatsApp plus phone calls and escalations, inside the clinic's Aumy; quoted after a free clinic audit
- ${ORIGIN}/about — the founder, Jayesh Chaudhari, and why Aumy exists
- ${ORIGIN}/demos — short, unedited demo videos of Aumy running a clinic
- ${ORIGIN}/compliance — security and compliance: data isolation, encryption, AWS Mumbai residency, DPDP Act 2023 and ABDM readiness
- ${ORIGIN}${NABH.PATH} — NABH-ready dental clinic software: UHID, consent forms, estimates, itemised bills and a full change history (NABH accredits clinics, not software)
- ${ORIGIN}/contact — talk to the Aumy team
- ${ORIGIN}/podcast — the Dental Growth podcast
- ${ORIGIN}/ai-receptionist — 24/7 AI receptionist for dental clinics: answers calls & WhatsApp, books appointments
- ${ORIGIN}/whatsapp-automation-for-clinics — WhatsApp automation on the official Business API: care-gap reminders, reactivation, campaigns
- ${ORIGIN}/growth — Dental Practice Growth Hub: practical guides on missed calls, lead follow-up, care gaps and patient reactivation for Indian dental clinics
- ${ORIGIN}${RYC.HUB_PATH} — How to Run Your Clinic: a free video series for dental clinic owners, one system per episode and the one number that checks it
${RYC.liveEpisodes().map((ep) => `- ${ORIGIN}${RYC.episodePath(ep)} — Part ${ep.part}: ${ep.h1} (video with chapters, full text and scorecard)`).join('\n')}
## Dental practice growth guides (free, no sign-up, India-focused)
${growthPosts.map((p) => `- ${ORIGIN}/growth/${p.slug} — ${p.title.replace(/\s+/g, ' ')}`).join('\n')}
- ${ORIGIN}/downloads/dental-clinic-revenue-leak-checklist.pdf — printable one-page front-desk checklist for practice managers

## Contact
AUM AI Healthcare Solutions, Sr. No. 78, Sasane Nagar, Lane 1, Hadapsar, Pune, Maharashtra 411028, India — jayesh.chaudhari@aumai.co.in
`,
  us: `# Aumy by AUM AI (United States)

> Two products on one platform.
> 1. Aumy for Dental Practices — an AI receptionist that answers every call and
>    text 24/7, books patients, handles no-shows, follows up care gaps and
>    treatment plans — the operating system for a growing dental practice.
>    BAA signed with the practice, full audit logging.
> 2. Aumy Business Manager — an "AI Employee" for any business: answers
>    customers on WhatsApp, Instagram, Facebook, web chat and phone; makes
>    human-sounding outbound sales calls; books meetings; runs Google Business
>    Profile; and ties ad spend to real outcomes.

## Key facts
- Aumy does NOT run your ads. It feeds real revenue back to Meta and Google so
  the ads your own team or agency runs can learn from real outcomes.
- Business Manager integrates with Shopify and WooCommerce. 7-day free trial, no card.
- Dental: $450/month per location + $600 one-time setup. Business Manager: from $77/month.
- Entity: AUM AI Healthcare Technology LLC, 30 N Gould St, Ste N, Sheridan, WY 82801.

## Pages
- ${ORIGIN}/ — Aumy, the operating system for a growing US dental practice
- ${ORIGIN}/business-manager — Aumy Business Manager for ecommerce, local and B2B businesses
- ${ORIGIN}/leak-calculator — 60-second check estimating what slips through the cracks: unanswered calls, no-shows and patients who never reappoint
- ${ORIGIN}/switch — moving from your current dental software: Aumy syncs with any PMS from day one and migrates the full history (patients, appointments, treatments, notes, images) for a one-time fee, no downtime
- https://aumai.co.in/ — India market

## Contact
jayesh@aumyai.com — +1 (307) 263-5098
`,
};

fs.writeFileSync(path.join(BUILD, 'llms.txt'), LLMS[MARKET] || LLMS.in);

console.log(`seo-files: wrote robots.txt, sitemap.xml (${urls.length} urls) and llms.txt for ${ORIGIN}`);
