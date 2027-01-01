/**
 * Home page: Aumy as ONE product (owner 2026-11-02: "keep it clean simple and easy to understand for clinic
 * owners … one clinic owner said I was confused what exactly you guys do … just have Aumy as one product with
 * AI Receptionist, voice receptionist, 100% Digital and paperless with all follow ups … currently in prod for
 * our live clients"; "Home page should be very very clear"). Mirrors the ads live since 2 Nov (persona: the
 * established practice owner, 3+ chairs and a front-desk team).
 *
 * ONE copy of the words: src/pages/Home.js renders them and scripts/prerender.js writes the same words into
 * the crawler HTML (slug ''). Edit here, never there.
 *
 * 3 Dec 2026 (owner): NO feature lists, module lists or how-it-works walkthroughs on this page or anywhere on the site
 *   ("for that they call us"; "our competitors get what exactly our product does"). Say the outcome (OUTCOME_BLOCK),
 *   show the proof, offer the call with Jayesh.
 *
 * Rules for these words:
 *   - no module names, no prices, no plans (owner 2026-11-02: "no pricing on website at all");
 *   - claims only what is switched on for at least one live clinic on prod (checked read-only 2026-11-02:
 *     Sterling, RB, Vinaykia, Dental Planet Elite). Off everywhere, so never claimed here: lab work ready,
 *     festival greetings, health tips, treatment suggestions;
 *   - the paperless list names real screens of the clinic software only;
 *   - numbers only from the approved proof list (src/data/proof.js): Sterling's "2 in 3 answered their reminder"
 *     (owner 2026-11-22, measured 23 Oct–21 Nov 2026; never "confirm") and the pooled "across dental clinics on
 *     Aumy" figures with their window;
 *   - module names stay off this page, links included (rule M04-M06): the link to the Aumy Clinic page reads
 *     "AI dental practice management software";
 *   - "100% digital and paperless" is the owner's own phrase (kept as he wrote it).
 *
 * `module.exports` on purpose: prerender.js is plain Node and require()s it.
 */

// Approved proof, one copy (owner 2026-11-13).
const { POOLED, STERLING_ANSWERED } = require('./proof');
// The 3 Dec 2026 offer, one copy of its words (src/data/offer.js).
const { OFFER, OUTCOME } = require('./offer');

// The one next step: the free clinic audit form. First-person, outcome-led label (reviewer, 2026-11-02).
const AUDIT = { label: 'Show me where my clinic loses patients', to: '/growth-audit' };

// "Your clinic, handled." (HANDLED, STORY_CLINIC) left on 2026-12-03 (owner: no feature lists); in git history.

// The line under every free-clinic-audit button (used by /revenue-generator; the home hero books a call instead).
const AUDIT_NOTE = 'Free clinic audit, no obligation. On your WhatsApp within 24 hours.';

// Hero: "Automate your clinic operations." (owner 2026-12-02, picked; he reopened the 9 Nov strategy-lock freeze for
// it: "We need to make our product offering very simple on our website, like Automate Clinic operations").
// ONE offer above the fold: headline, sub-line, four plain "what Aumy does" lines, one button. Title, sub and button
// are the owner's EXACT words; change one only to fix grammar. No module names, no steps and no services here: the
// Google/website and ads services live on /services, for clinics on Aumy (strategy lock rule 3).
// The previous hero ("Run your clinic without the stress.", "Our 3 Step Proven Framework", three numbered outcomes) is
// in git history before this commit; its three steps left the site on 2026-12-03 (owner: no feature lists or how-it-works pages).
// 3 Dec 2026 (owner, the Grand Slam offer): the sub-line is the offer's, and the four lines are what the clinic gets
// (src/data/offer.js). The guarantee sits under the button, next to the 5-a-month line.
// 3 Dec 2026, afternoon (owner): headline "Stress-free dentistry." (the outcome), sub "We automate your clinic operations
// with our 4C framework …" (the method), then the outcome block, the guarantee, the proof and the one button.
// SEO (skill clinic-website-seo rule 18, the home H1 carries the money keyword): the small line above the headline is
// INSIDE the <h1> (src/pages/Home.js, scripts/prerender.js), so the H1 reads "AI dental clinic software for dental clinic
// owners. Stress-free dentistry." and the title tag leads with the outcome and carries the search phrase.
// 20 Dec 2026 (owner): H1 "Stress-free dentistry.", sub-heading "Get your best hours back." (HERO.subhead), then the
// systems line (HERO.sub, in place of the 4C line); the closing band says "Get your best hours back." (FINAL).
const HERO = {
  // Owner 13 Dec 2026: no "software" in visible copy (it commoditises Aumy). 23 Dec 2026 (owner): visitors did not get
  // what Aumy is, so the eyebrow says it and the sub-line names "clinic software" + "AI front desk" (src/data/offer.js).
  // CSS sets it in capitals. It stays INSIDE the <h1> (SEO rule 18).
  eyebrow: 'The AI platform that runs your dental clinic',
  title: OFFER.headline,
  subhead: OFFER.subhead,
  sub: OFFER.sub,
  chips: OFFER.heroChips,
  // 23 Dec 2026 (owner): the chips moved into the hero panel, under this heading, in place of the outcome lines.
  chipsTitle: 'What Aumy does for your clinic',
  proof: OFFER.proof,
  // The four "What you get" lines became the outcome block (owner 2026-12-03, "trim them to outcomes").
  outcome: OUTCOME,
  // Same destination as every "call with Jayesh" button on the site (src/data/apply.js PATH: three questions, then
  // bm.aumyai.com/call). No call length is said anywhere (owner 3 Dec 2026).
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  guarantee: OFFER.guarantee.short,
  // Owner 23 Dec 2026 ("many big clinics will be fearful of starting from scratch"): the same words he says in the VSL
  // (v7, after the setup line). Shown under the guarantee.
  stepByStep: 'Start with what hurts most. Your current software keeps running alongside, and we move you over step by step, at your pace.',
  ctaNote: OFFER.scarcity,
};

// The outcome block (owner 2026-12-03: "I dont want our feature list to be on the website, for that they call us"; it
// replaces "And every follow-up, done for you." and its 14-row follow-up list, the "Aumy is one product. It does four
// things." list and the three-step STEPS data, all in git history before this commit). Words: src/data/offer.js OUTCOME.
const OUTCOME_BLOCK = OUTCOME;

const PROOF = {
  eyebrow: 'From a clinic that runs on Aumy',
  // Word for word from her Google review (src/data/googleReviews.js, the hero review).
  quote: 'My only regret? That we didn’t have this years ago.',
  who: 'Dr Priyanka Giroti',
  where: 'The Sterling Dental Clinic, New Delhi · 26 years in practice',
  statN: STERLING_ANSWERED.short,
  statT: STERLING_ANSWERED.line,
  statS: STERLING_ANSWERED.window,
  reviewsLink: 'Read our Google reviews',
};

// 23 Dec 2026 (owner): the canonical fit line, OFFER.fit (no revenue figure, no chairs line). Was "Built for practices
// with 3+ chairs and a front-desk team." (chairs stopped being a filter on 17 Dec).
const FIT = {
  title: OFFER.fit,
  body: 'Your front desk looks after the patients in the clinic. Aumy looks after everyone else: the enquiries, the calls, the reminders and the follow-ups that slip between busy people.',
};

// "The offer" (owner 2026-12-03, the Grand Slam offer): what you get, what is included, the go-live guarantee, the proof,
// why now, and where the price is given. Replaces "Switching to Aumy" (owner 2026-11-11: "Live in a week", "From signing
// to your first patient messages in about 7 days"), which the measured onboarding times (3 Dec 2026) did not support;
// that section is in git history. "Keep your practice software, or move fully to Aumy" lives on in the FAQ below.
const OFFER_STACK = {
  eyebrow: 'The offer',
  title: 'Everything set up for you.',
  // 3 Dec 2026, afternoon (owner): the method line under the section title. Since 19 Dec 2026 the hero has its own
  // sub-line, so this reads OFFER.method (the same 4C words as before).
  sub: OFFER.method,
  outcome: OUTCOME,
  includedTitle: OFFER.includedTitle,
  included: OFFER.included,
  guarantee: OFFER.guarantee,
  proof: OFFER.proof,
  scarcity: OFFER.scarcity,
  price: OFFER.price,
  cta: HERO.cta,
};
// The closing band (home and /revenue-generator), owner-approved consistency pass 2026-11-28: the hero's headline,
// its scarcity line and the call with Jayesh. The free clinic audit (AUDIT) stays live at /growth-audit.
// 3 Dec 2026: the guarantee joins the scarcity line.
// 20 Dec 2026 (owner): "Get your best hours back." instead of repeating the headline.
const FINAL = {
  title: OFFER.closing,
  sub: `${OFFER.guarantee.short} ${OFFER.scarcity}`,
  cta: HERO.cta,
  // Owner 13 Dec 2026 (picker "Quiet line, dental stays lead"): one quiet line for skin & aesthetic clinics; ads and proof stay dental.
  alsoFor: { label: 'Also for skin & aesthetic clinics', to: HERO.cta.to },
};

// Pooled proof band (owner 2026-11-13): approved wording only, from src/data/proof.js.
const POOLED_PROOF = POOLED;

// Search questions (owner 2026-11-13: the home page targets "AI dental clinic software"; the Aumy Clinic page targets
// "AI dental practice management"). Shown on the page AND in the FAQPage JSON-LD (prerender reads the same list).
// Answers repeat only what this page already says. No price: the call with Jayesh gives the figure. Since 3 Dec 2026
// (owner) the answers say the outcome only, never how Aumy does it (no feature lists anywhere on the site).
const FAQ = {
  title: 'AI dental clinic software: questions, answered',
  items: [
    {
      q: 'What is AI dental clinic software?',
      a: 'Aumy is the AI platform that runs your dental clinic: your clinic software, CRM, marketing engine and AI front desk in one, built for dental clinics in India. Every patient followed up, every appointment confirmed, every call answered, even at night. You approve what goes out.',
    },
    {
      q: 'What is dental practice management software?',
      a: 'It is the system a dental clinic runs its day on. Aumy includes AI dental practice management, so the same system also answers your patients and follows them up. A call with Jayesh shows you what it would do for your clinic.',
    },
    {
      q: 'Does Aumy have an AI receptionist for dental clinics?',
      a: 'Yes, as one part of Aumy: the AI front desk. Every call and WhatsApp is answered, even at night, and the patient is booked. Your team stays in control.',
    },
    {
      q: 'Does Aumy replace my front desk?',
      a: 'No. Your front desk stays. Aumy picks up what they can’t get to: the enquiries, the calls, the reminders and the follow-ups that slip between busy people.',
    },
    {
      q: 'Can I keep my current practice software?',
      a: 'Yes. Keep your practice software, or move fully to Aumy. If you move, we move your data over for you.',
    },
    {
      q: 'How much does Aumy cost?',
      a: 'There are four monthly plans: Basic, Pro and Ultra for one clinic, and Business for two or more clinics. The prices are on our pricing page (aumai.co.in/pricing). Basic has no setup fee when you sign up yourself and have no patient data to move. Pro, Ultra, Business and moving your data have a one-time setup fee. It depends on your clinic, so we agree it on a call, before anything starts.',
    },
  ],
  // Internal links (owner 2026-11-13): home, the Aumy Clinic page and /ai-receptionist link to each other.
  links: [
    { to: '/modules/dental-clinic-management-software', label: 'AI dental practice management software' },
    { to: '/ai-receptionist', label: 'AI receptionist for dental clinics' },
  ],
};

// "Hear it from Dr Priyanka" (owner 2026-11-28, picked "Section under the hero"): one upright film.
// src/components/DrPriyankaFilm.js draws it; scripts/prerender.js writes the same words (a link to the film). The caption
// and the line are the owner's wording, keep exactly; no claim beyond them. The film loads only on tap (preload="none").
// Since 2026-12-06 (owner: "Dr Priyanka's Miami testimonial is my car ad — it should be just her full testimonial
// without me in it") the film is HER OWN recording, whole (29 s, her words untouched), with captions and her name
// panel. One version, so no language switch: she speaks English, and only the founder's part differed between the old
// EN and HI car-ad cuts. Files NOT in git or the build: CloudFront serves them from S3 aumai-marketing-media (prefix
// site/). The old car-ad cuts public/videos/testimonials/dr-priyanka-miami-{en,hi}.mp4 stay in the repo: BM WhatsApp
// templates send those URLs as video headers.
const MIAMI_MEDIA_BASE = 'https://d2o0sstcslm0d8.cloudfront.net/site';
const DR_PRIYANKA_FILM = {
  id: 'dr-priyanka',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Dr Priyanka, on holiday in Miami',
  who: 'Dr Priyanka · The Sterling Dental Clinic, Delhi',
  line: 'She and Dr Tarun flew to Miami for Thanksgiving. Their clinic didn’t stop.',
  switchLabel: 'Video language',
  playLabel: 'Watch her story',
  // Same destination as every "call with Jayesh" button on the site (src/data/apply.js PATH).
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'en',
      label: 'English',
      lang: 'en',
      src: `${MIAMI_MEDIA_BASE}/dr-priyanka-miami-full-720.mp4`,
      poster: `${MIAMI_MEDIA_BASE}/dr-priyanka-miami-full-poster.jpg`,
    },
  ],
};

// The Aumy sales video (VSL) is the home hero film since 2026-12-01 (owner: "this becomes hero and dr priyankas
// testimonial shifts 1 row down"). Files are NOT in git or the build: since 2026-12-01 CloudFront (E2XM9NO4VTKQRI)
// serves them from the private S3 bucket aumai-marketing-media (prefix vsl/), so viewers never load the prod box.
// Hinglish is the default. 720p below 900px wide, 1080p from 900px. bm.aumyai.com/call (Aumy-BM-Web) loads the same
// files from the same CloudFront domain.
// Since 2026-12-02 (owner, after the Remotion review: "its fantastic lets put it on our website and call booking page"
// and "I want that also to be new version, it's ok if 999 is not mentioned in the video, we will have it mentioned on
// screen") ONE film plays whatever BM's "Charge ₹999 to book a call" switch says: the Remotion re-edit (11:40.8, the
// no-fee timeline and voice, new graphics and captions; own file names vsl/aumy-vsl-remotion-*, own poster per version).
// English is its Remotion twin (English captions and graphics, same voice) since 2026-12-02. The old 11:54 cut that mentioned the ₹999
// (aumy-vsl-{hinglish,english}-*) and the 11:41 aumy-vsl-nofee-* files stay in S3, unreferenced (rollback).
// Poster since 2026-12-07: Jayesh at 2:57 (owner: "change the vsl thumbnail to my photo"). Before that, 2026-12-06 (owner: "remove my thumbnail and make one of the doctors' good frames the thumbnail", picked
// Dr Priyanka): ONE poster for both languages, her VSL frame (0:50) on navy with the VSL's own name panel, top right so
// the Play button never covers it. The old per-language posters (aumy-vsl-remotion-*-poster.jpg) stay in S3 (rollback).
const VSL_BASE = 'https://d2o0sstcslm0d8.cloudfront.net/vsl';
// Since 2026-12-07, evening (owner): the raised-finger frame again, one per language, as until 5 Dec.
// Since 2026-12-12 (owner: "put the new vsl on the website and call page"): VSL v2, 11:46.6, the same film with Dr
// Priyanka's 11 Dec cards (194 bookings / 63 while closed, "more than ₹5 lakh", the second clinic) opening the
// testimonial montage and his "Irrelevant" line in his own part (3:23). New file names vsl/aumy-vsl-v2-* and
// vsl/hls/aumy-vsl-v2-*; the poster is the same raised-finger frame. Rollback: the aumy-vsl-remotion-* names
// (still in S3, untouched).
// v3, same evening (owner: "the adapt karo scene doesnt fit the vsl please remove it from the middle"): the "Irrelevant" /
// "adapt karo" insert is gone again, so his part is the live film frame for frame; 11:33.8. Names vsl/aumy-vsl-v3-*;
// v2 stays in S3 (rollback).
// v4 (owner 2026-12-16, Dr Rajesh's doubt line removed everywhere): in the chapter-1 montage his card (0:30.2) now says
// his previous sentence, "I couldn't believe that everything can be automated." (the client montage v6 card); everything
// else is v3, later by 1.13 s; 11:34.9. Names vsl/aumy-vsl-v4-* and vsl/hls/aumy-vsl-v4-*; v3 stays in S3 (rollback). The
// poster frame is unchanged, so the v3 posters stay.
// English v5 (owner 2026-12-18): the re-shot English VSL (clean-shaven), 15:24, names vsl/aumy-vsl-v5-english-*, its own
// raised-finger poster (aumy-vsl-v5-english-poster.jpg, 4:04 of the film). Hinglish stays v4. Rollback: English back to v4.
// English v7 (owner 2026-12-23): v5 plus his stock / inventory lines, 15:44, names vsl/aumy-vsl-v7-english-*; the poster frame
// is unchanged, so the v5 poster stays. Rollback: English back to v5.
// English v8 (owner 2026-12-24): the price he says is out, the three public plan cards (/pricing) hold the screen for 5 seconds
// instead; 15:32, names vsl/aumy-vsl-v8-english-*, the v5 poster stays. Rollback: English back to v7.
// English v9 (owner 2026-12-25, "this is now our final pricing"): v8 with the four final plans on the two price cards; same length,
// sound and poster, names vsl/aumy-vsl-v9-english-*. Rollback: English back to v8.
// English v10 (owner 2026-12-30, no stock and no lab work anywhere): v9 without those lines, 15:28, names vsl/aumy-vsl-v10-english-*,
// the v5 poster stays. Rollback: English back to v9.
// English v11 (owner 2027-01-01): v10 + a 10-second scene of Kakatiya Dental's 2nd clinic at 8:37, 15:38, names
// vsl/aumy-vsl-v11-english-*, the v5 poster stays. Rollback: English back to v10.
// English only since 2026-12-18, evening (owner: "Put the new one everywhere"): the Hinglish v4 version is off the hero (one
// version = no language switch, VslFilm.js); its files stay in S3. Rollback: add the hinglish entry back to versions.
const VSL_CUT = { hinglish: 'v4', english: 'v11' };
const vslPoster = (lang) => (lang === 'english' ? `${VSL_BASE}/aumy-vsl-v5-english-poster.jpg` : `${VSL_BASE}/aumy-vsl-v3-${lang}-poster.jpg`);
const vslSrc = (lang, res) => `${VSL_BASE}/aumy-vsl-${VSL_CUT[lang]}-${lang}-${res}.mp4`;
const VSL_FILM_NOFEE = {
  id: 'aumy-video',
  name: 'Aumy: the video',
  switchLabel: 'Video language',
  playLabel: 'Watch the video',
  duration: 'PT15M38S',
  poster: vslPoster('english'),
  versions: [
    { key: 'english', label: 'English', lang: 'en', poster: vslPoster('english'), src720: vslSrc('english', 720), src1080: vslSrc('english', 1080) },
  ],
};

// BM's ₹999 switch on (src/data/bookingConfig.js deposit_required): the same film, and the fee is said on screen in a
// small note under the player instead of in the video (owner 2026-12-02). Off: no note.
// Object.assign, not {...VSL_FILM_NOFEE}: Babel turns object spread into an imported helper, which makes this CommonJS
// file an ES module and empties its module.exports in the React build ("X is not exported").
const VSL_FILM = Object.assign({}, VSL_FILM_NOFEE, {
  feeNote: 'Booking a call needs a ₹999 commitment, refunded in full after the call.',
});
const vslFilmFor = (depositRequired) => (depositRequired === true ? VSL_FILM : VSL_FILM_NOFEE);

// "See what our clients say about Aumy" (owner 2026-12-01: "I want the all client montage on our website also"): the
// 54-s testimonial montage (quote cards: Dr Rajesh, Dr Priyanka, Dr Tarun, Indu, Dr Arunachalam, Dr Jugal, Dr Ronak,
// Dr Priyanka in Miami), without the ads' "How did they do it?" end card. v2 (owner 2026-12-01: "we should also join the
// thank you and love aumy montage that we have attached to end of our vsl"): + a navy dip + the VSL's thank-you reel
// (Dr Jugal, Indu, Dr Arunachalam, Dr Rajesh, Dr Priyanka in Miami, Dr Ronak), 1:10 in all, join at 53.8 s. Poster
// unchanged (Dr Tarun's card).
// v3 (owner 2026-12-01): the thank-you part re-cut from the original clips, sound and lips matched; Dr Tarun's
// "one screen" card moved to just before Dr Ronak's so the Sterling cards don't bunch up at the start.
// v4 (same day): the same cut with continuous sound. v1-v3 had gaps in the audio timeline (~0.5 s in all) that
// browsers skip, so the voice ran ahead of the lips, most of all in the thank-you part.
// v5 (owner, same day: "move Indu after Ronak"): Indu's card now sits between Dr Ronak's and Dr Jugal's, so no
// Sterling cards run three in a row. Same continuous sound.
// v6 (owner 2026-12-16: Dr Rajesh's doubt line removed everywhere): card 1 re-cut to his previous sentence, "I couldn't
// believe that everything can be automated." (DrRajeshReddy.mp4 104.70-108.70); every other card and the thank-you
// part are v5 frame for frame. 1:11. Names site/aumy-client-montage-v6-*; the v5 files stay in S3 (rollback). Same poster.
// The first section under the hero; the single "Hear it from ..." films follow it. Same player as the VSL (src/components/VslFilm.js, one version so no switch, no
// watch beacons). Files NOT in git or the build: CloudFront serves them from S3 aumai-marketing-media (prefix site/).
// The clinic line names clinics and cities only: never a count of clinics on Aumy (owner rule).
const SITE_MEDIA_BASE = 'https://d2o0sstcslm0d8.cloudfront.net/site';
const CLIENT_MONTAGE_FILM = {
  id: 'clients-video',
  eyebrow: 'From dental clinics on Aumy',
  title: 'See what our clients say about Aumy',
  name: 'See what our clients say about Aumy',
  playLabel: 'Watch the video',
  duration: 'PT1M11S',
  poster: `${SITE_MEDIA_BASE}/aumy-client-montage-poster.jpg`,
  versions: [
    { key: 'clients', label: 'English', lang: 'en', src720: `${SITE_MEDIA_BASE}/aumy-client-montage-v6-720.mp4`, src1080: `${SITE_MEDIA_BASE}/aumy-client-montage-v6-1080.mp4` },
  ],
  clinicsLead: 'Doctors and teams, in their own words, from',
  clinics: [
    'The Sterling Dental Clinic, Delhi',
    'Dental Planet, Hyderabad',
    'Smiles India Family Dentistry, Chennai',
    'Vinaykia Dental Care, Pune',
    'The Dental & Physiotherapy Studio, Hubballi',
  ],
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
};

// Dr Priyanka's Sterling film (1 min, upright) left the hero on 2026-12-01 for the VSL and is now the first section
// under it (owner: "dr priyankas testimonial shifts 1 row down"). Same file and caption line as before
// (src/data/explainers.js HERO_VIDEO). id 'sterling-video' keeps the anchor her Google review links to.
const DR_PRIYANKA_STERLING_FILM = {
  id: 'sterling-video',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Hear it from Dr Priyanka',
  who: 'Dr Priyanka · The Sterling Dental Clinic, Delhi',
  line: '26 years in Delhi. Dr Priyanka on what changed with Aumy.',
  switchLabel: 'Video language',
  playLabel: 'Watch her story',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'sterling',
      label: 'The Sterling Dental Clinic',
      src: '/videos/testimonials/sterling-dr-priyanka-hero.mp4',
      poster: '/videos/testimonials/sterling-dr-priyanka-hero.jpg',
    },
  ],
};

// SEO (same strings in scripts/prerender.js slug '', public/index.html and the share card). Rewritten 2026-12-02 for
// the new hero ("Automate your clinic operations."): the owner's line, with "dental clinic" for search (rule M11) and
// "AI dental clinic software" kept in the description (the 13 Nov search target).
// 3 Dec 2026, afternoon: "Stress-free dentistry." leads; the search phrase "AI dental clinic software" stays in the title
// and the description. The 2 Dec card (aumy-automate-clinic-operations) stays in public/og for old shares.
// 20 Dec 2026 (owner): "Stress-free dentistry. Get your best hours back." leads, the systems line follows, the search
// phrase stays. New card aumy-best-hours-back (the 3 Dec card aumy-stress-free-dentistry stays for old shares).
const SEO = {
  title: 'Stress-Free Dentistry. Get Your Best Hours Back | Aumy',
  description:
    'Stress-free dentistry. Get your best hours back. Aumy is your clinic software, CRM, marketing engine and AI front desk in one. Your team steps in only when a person is really needed. AI dental clinic software.',
  shareImage: '/og/aumy-best-hours-back-1200x630.png',
  shareAlt: 'Stress-free dentistry. Get your best hours back. Aumy for dental clinics',
};

// Hidden search data (JSON-LD, llms.txt). public/index.html carries a typed copy of ORG_DESCRIPTION.
// Rewritten 2026-12-03 (owner: no feature lists anywhere, "for that they call us"): the outcome only. No prices.
// 19 Dec 2026 (owner): leads with the one-line positioning ("Aumy gives dentists their best time back. We put your
// clinic's operations on systems, so you can delegate, step away, and still grow."), in the third person here.
// 22 Dec 2026 (owner): that line is retired for the one in src/data/offer.js OFFER.sub ("Aumy runs your clinic's daily
// work on its own ..."), in the third person here. SEO.description above carries it word for word.
// 23 Dec 2026 (owner, the canonical block): the eyebrow, OFFER.sub and the six chips, in the third person. The 4C method
// line and "runs ... daily work on its own" are retired. public/index.html carries a typed copy of ORG_DESCRIPTION.
const ORG_DESCRIPTION =
  'AUM AI makes Aumy, the AI platform that runs a dental clinic, for dental clinics in India: stress-free dentistry. Aumy is the clinic’s software, CRM, marketing engine and AI front desk in one: appointments, records and billing; calls and WhatsApp answered 24/7; reminders and recalls sent; every lead followed up till it books; ads that turn into bookings. The team steps in only when a person is really needed. Setup is done for the clinic.';
const PRODUCT_DESCRIPTION =
  'Aumy is the AI platform that runs a dental clinic, built for dental clinics in India: stress-free dentistry. It is the clinic’s software, CRM, marketing engine and AI front desk in one: appointments, records and billing; calls and WhatsApp answered 24/7; reminders and recalls sent; every lead followed up till it books; ads that turn into bookings. The team steps in only when a person is really needed. For dental clinics with a front desk. Live in 14 days, or the setup fee back. The details and the price are given on a call with Jayesh.';

// Dr Rajesh K Reddy's testimonial (owner 2026-11-29: 'put this video on our marketing website'). Same section as Dr
// Priyanka's film. v2 (owner 2026-12-16: his doubt line "creates a doubt in people's mind", remove it everywhere): the
// opening hook card and that sentence are cut out; he keeps "I couldn't believe that everything can be automated."
// New files ...-v2.mp4 / -v2-poster.jpg; the v1 files stay in public/ unreferenced (rollback). Never bring the
// removed line back in copy, captions, hooks or cards.
const DR_RAJESH_FILM = {
  id: 'dr-rajesh',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Hear it from Dr Rajesh',
  who: 'Dr Rajesh K Reddy · Founder, Dental Planet, Hyderabad',
  line: 'He couldn’t believe everything could be automated, until he saw it in action in his clinic.',
  switchLabel: 'Video language',
  playLabel: 'Watch his story',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'en',
      label: 'English',
      lang: 'en',
      src: '/videos/testimonials/dr-rajesh-reddy-dental-planet-v2.mp4',
      poster: '/videos/testimonials/dr-rajesh-reddy-dental-planet-v2-poster.jpg',
    },
  ],
};

// Dr Tarun and Indu, The Sterling Dental Clinic (owner 2026-11-29: 'put this also as a separate testimonial').
const DR_TARUN_INDU_FILM = {
  id: 'dr-tarun-indu',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Hear it from Dr Tarun and Indu',
  who: 'Dr Tarun and Indu · The Sterling Dental Clinic, Delhi',
  line: 'Every patient on one screen. Days of follow-up work, now a few minutes.',
  switchLabel: 'Video language',
  playLabel: 'Watch their story',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'en',
      label: 'English',
      lang: 'en',
      src: '/videos/testimonials/sterling-dr-tarun-indu.mp4',
      poster: '/videos/testimonials/sterling-dr-tarun-indu-poster.jpg',
    },
  ],
};

const DR_JUGAL_FILM = {
  id: 'dr-jugal-patel',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Hear it from Dr Jugal Patel',
  who: 'Dr Jugal Patel · The Dental & Physiotherapy Studio, Hubballi',
  line: 'We chose Aumy to stay on top of patient follow-ups and provide an exceptional experience at every step.',
  switchLabel: 'Video language',
  playLabel: 'Watch his story',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'en',
      label: 'English',
      lang: 'en',
      src: '/videos/testimonials/dr-jugal-patel-dps.mp4',
      poster: '/videos/testimonials/dr-jugal-patel-dps-poster.jpg',
    },
  ],
};

// Kakatiya Dental, Warangal: their 2nd clinic, Kakatiya Dental Lounge, opened on Aumy (owner 2026-12-23: "put the existing
// one on our website right away", "it should be the first one"). Built from the clinic's own opening reels, Dr Sudhakar's
// permission given (owner 23 Dec). 26.5 s, upright. The FIRST film on the home page, above the client montage.
const KAKATIYA_FILM = {
  id: 'kakatiya-dental-lounge',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Kakatiya Dental opened their 2nd clinic with Aumy',
  who: 'Dr K Sudhakar and Dr K Tulasi · Kakatiya Dental Lounge, Warangal',
  line: 'Their new clinic, Kakatiya Dental Lounge, runs on Aumy.',
  switchLabel: 'Video language',
  playLabel: 'Watch the opening',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'en',
      label: 'English',
      lang: 'en',
      src: '/videos/testimonials/kakatiya-dental-lounge-second-clinic.mp4',
      poster: '/videos/testimonials/kakatiya-dental-lounge-second-clinic-poster.jpg',
    },
  ],
};

const DR_ARUNACHALAM_FILM = {
  id: 'dr-arunachalam',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Hear it from Dr Arunachalam',
  who: 'Dr Arunachalam · Smiles India Family Dentistry, Chennai',
  line: 'Every follow-up, every reminder, every recall now happens on time, without my team having to chase it.',
  switchLabel: 'Video language',
  playLabel: 'Watch his story',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'en',
      label: 'English',
      lang: 'en',
      src: '/videos/testimonials/dr-arunachalam-smiles-india.mp4',
      poster: '/videos/testimonials/dr-arunachalam-smiles-india-poster.jpg',
    },
  ],
};

const DR_RONAK_FILM = {
  id: 'dr-ronak-oswal',
  eyebrow: 'From a dental clinic on Aumy',
  title: 'Hear it from Dr Ronak Oswal',
  who: 'Dr Ronak Oswal · Vinaykia Dental Care',
  line: 'Aaj mere paas itne patients aa rahe hain ki main ek extra chair lagane ka soch raha hoon.',
  switchLabel: 'Video language',
  playLabel: 'Watch his story',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
  versions: [
    {
      key: 'hi',
      label: 'हिंदी',
      lang: 'hi',
      src: '/videos/testimonials/dr-ronak-oswal-vinaykia.mp4',
      poster: '/videos/testimonials/dr-ronak-oswal-vinaykia-poster.jpg',
    },
  ],
};

module.exports = { AUDIT, AUDIT_NOTE, HERO, OUTCOME_BLOCK, VSL_FILM, VSL_FILM_NOFEE, vslFilmFor, KAKATIYA_FILM, CLIENT_MONTAGE_FILM, DR_PRIYANKA_STERLING_FILM, DR_PRIYANKA_FILM, DR_RAJESH_FILM, DR_TARUN_INDU_FILM, DR_JUGAL_FILM, DR_ARUNACHALAM_FILM, DR_RONAK_FILM, PROOF, POOLED_PROOF, FIT, OFFER_STACK, FAQ, FINAL, SEO, ORG_DESCRIPTION, PRODUCT_DESCRIPTION };
