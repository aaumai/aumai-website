/**
 * The Aumy offer, ONE copy of the words (owner, Jayesh, 3 Dec 2026, built on the Grand Slam Offer framework).
 * The home hero, the home "The offer" section, the closing band, /services and scripts/prerender.js all read it.
 * BM's booking page (Aumy-BM-Web sales-call-page.tsx OFFER) and BM's sales AI (BM mig 628) carry the same words: change
 * one, change all three the same day (rule M02).
 *
 * Rules for these words:
 *   - headline and sub-line are the owner's exact words;
 *   - no price or figure in these words: the plans live only on /pricing (owner 24 Dec 2026, src/data/pricing.js), the
 *     setup fee is agreed on the call with Jayesh (no call length anywhere, owner 3 Dec 2026);
 *   - no software named in the public copy ("your current software"): the owner's 11 Nov rule for this site and rule M16
 *     (no competitor names). BM's sales AI may name Practo and BestoSys when a doctor asks;
 *   - PROOF is the owner's approved unnamed figure (3 Dec 2026): measured read-only 3 Dec, 1-30 Nov 2026 IST, 194 visits
 *     booked by Aumy, 63 of them while the clinic was closed; never round up, never name the clinic next to it;
 *   - never a count of clinics on Aumy (owner rule);
 *   - GUARANTEE is public only in the words the owner approved. Its contract version is MSA clause 5A / Schedule 1;
 *     the short terms line below must say the same as the contract.
 *
 * `module.exports` on purpose: prerender.js is plain Node and require()s it.
 */
// 3 Dec 2026, afternoon (owner, picked): "Stress-free dentistry." is the OUTCOME headline and automating the clinic's
// operations with our 4C framework (Convert, Confirm, Care, Come back) is the METHOD (owner: "Method is Automation with
// our legacy 4C framework"). The morning's headline "Automate your clinic operations." became the sub-line. Never list
// what each C does on a public page (no feature lists, owner 3 Dec); BM's AI explains a C only when asked, in one outcome line.
// 19 Dec 2026 (owner, pickers; he reopened the positioning himself: "give dentists their best time back … instead of
// selling aumy as a platform make it a medium to give dentists their time back, grow with systems, delegate and still
// grow"). 20 Dec 2026 (owner): "let stress free dentistry be the main and sub as get your best hours back": the H1 stays
// "Stress-free dentistry.", the sub-heading is "Get your best hours back.", the systems line supports it (it replaces the
// 4C line in the hero), and the closing band says "Get your best hours back.". The 4C line stays under "The offer".
// 22 Dec 2026 (owner, picker): the systems line "Aumy puts your dental clinic on systems, so your team handles the daily
// work, you delegate with confidence, and your clinic still grows." is replaced by the line in `sub` below. His reason:
// the old line sounds like the team still does the work they are handed, which is what clinics do today; Aumy does it
// all, even the delegation; the doctor treats patients and the team handles only what needs a person.
// 23 Dec 2026 (owner, chat): visitors still did not get what Aumy IS (he kept explaining it is also their clinic software).
// The hero now says it in 5 seconds: an eyebrow (homeOneProduct.js HERO.eyebrow), the `sub` below in his exact words, and
// the five `heroChips`. The 22 Dec "runs your clinic's daily work on its own" line stays in the meta description and the
// hidden search text (homeOneProduct.js SEO / ORG_DESCRIPTION). BM /call/start carries the same block (Aumy-BM-Web).
// 23 Dec 2026, later (owner, picker "the CANONICAL block", one wording for the whole site and the VSL page): the sub-line
// names all four things Aumy is (clinic software, CRM, marketing engine, AI front desk), six chips, the fit line below,
// and "Book a call with Jayesh". Retired everywhere on the site, meta and search text included: "Aumy runs your clinic's
// daily work on its own", the 4C method line, "Automate your clinic operations.", "Stop losing patients.", "Meta ads run
// for you", and any framing of Aumy as only a receptionist, only software or a chatbot.
const OFFER = {
  headline: 'Stress-free dentistry.',
  subhead: 'Get your best hours back.',
  sub: 'Aumy is your clinic software, CRM, marketing engine and AI front desk in one. Your team steps in only when a person is really needed.',
  // The small chips under the hero sub-line (owner 23 Dec 2026, canonical block, exact words; his stock chip out again on 29 Dec 2026: we do not sell stock management). What Aumy covers, in
  // one glance; not a feature list (no rows, no detail, no prices).
  heroChips: [
    'Appointments, records & billing',
    'Calls & WhatsApp answered 24/7',
    'Reminders & recalls sent',
    'Every lead followed up till it books',
    'Ads that turn into bookings',
  ],
  // The fit line (owner 23 Dec 2026: no revenue figure on the website, no chairs line).
  fit: 'For dental clinics with a front desk.',
  // Under the title of the home "The offer" section. Was the 4C method line until 23 Dec 2026 (retired); now a faithful
  // shortening of `sub`.
  method: 'Your clinic software, CRM, marketing engine and AI front desk in one.',
  // The closing band above the last call button (owner 20 Dec 2026). It repeated the headline until then.
  closing: 'Get your best hours back.',
  // The four "What you get" lines left on 2026-12-03 (owner: "trim them to outcomes"): the outcome block (OUTCOME below)
  // says it on the home hero, the home offer section and BM /call.
  includedTitle: 'Included, at no extra charge',
  included: [
    'Your data moved over from your current software',
    'Your WhatsApp message templates written and approved for you',
    'Training for your front desk',
    'A login to try Aumy yourself for a few days',
  ],
  guarantee: {
    short: 'Live in 14 days, or your setup fee back.',
    terms: 'Live means your AI receptionist answering patients on your WhatsApp and your appointment reminders going out. The 14 days start once you’ve signed, paid the setup fee, and given us your WhatsApp access and data export. Days we’re waiting on your clinic, or on Meta’s review, don’t count. If we miss it, we refund the setup fee you paid and still finish your setup.',
  },
  proof: 'One Delhi dental clinic: 190+ appointments booked by Aumy in November 2026, 60+ of them while the clinic was closed.',
  scarcity: 'We onboard only 5 clinics a month.',
  price: 'Our monthly plans are on the pricing page. The setup fee is agreed on a call with Jayesh.',
};

/**
 * The outcome block (owner, 3 Dec 2026: "I dont want our feature list to be on the website, for that they call us. We
 * keep it simple and provide clarity from now onwards, not confuse them." and "it should be nowhere on our website, also
 * our competitors get what exactly our product does and they can also copy it"). These two lines replace every feature
 * list, module list and how-it-works walkthrough on the site: say the outcome, show the proof, offer the call.
 */
const OUTCOME = {
  // Owner-approved words (7 Dec 2026), also above the button on /call: keep exactly. Never "No. 1 in your city".
  title: 'Become the best-run dental clinic in your city.',
  promise: 'Every call answered. Every appointment confirmed. Every patient followed up.',
  line: 'Every patient followed up, every appointment confirmed, every call answered, even at night.',
  sub: 'You approve what goes out. Your team stops chasing.',
};

// The switch band (owner, 3 Dec 2026): a big pain point, shown big and bold under the home hero.
// "if you are stuck with your old practice management vendor we will help you to get out of it and migrate all your data".
// Outcome words only (no vendor names, no price, no 'free').
const SWITCH = {
  title: 'Stuck with your old clinic software?',
  sub: 'We get you out of it. Our team moves all your data to Aumy for you: every patient, appointment, bill and record.',
  cta: { label: 'Book a call with Jayesh', to: '/apply' },
};

module.exports = { OFFER, OUTCOME, SWITCH };
