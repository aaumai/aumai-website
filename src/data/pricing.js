/**
 * /pricing: Aumy's public plans for new dental clinics. ONE copy of the numbers and the words.
 *
 * Owner, 24 Dec 2026: "I think we should be transparent that way many smaller clinics will also approach us". This
 * replaces "no pricing on website at all" (2 Nov 2026, reconfirmed 4 Nov). The plans are his standard for new
 * clinics: Basic, Pro, Ultra, and Business for clinic groups (25 Dec 2026; the day before: Basic, Pro, Business). The one-time setup fee's AMOUNT stays off this page on his word ("keep
 * one time set up fee off the pricing page", "we can decide that over the call"); the page still says there is one, so
 * nobody meets it first on the call, and because the home page already promises "or your setup fee back".
 *
 * Read by src/pages/PricingPage.js, scripts/prerender.js (crawler HTML + JSON-LD) and scripts/seo-files.js (llms.txt),
 * so the price a person sees and the price Google or an AI assistant quotes can never drift apart. Change a price HERE
 * and nowhere else; other pages only link to /pricing. The same figures live in the contract's Schedule 1 and the
 * one-page proposal: change all of them the same day.
 *
 * Rules for these words: one short outcome per line (owner 3 Dec 2026: no feature lists or how-it-works), "dental clinic",
 * no trial, no discount, no clinic count, nothing the product does not do today (no combined dashboard across branches).
 *
 * `module.exports` on purpose: the prerender scripts are plain Node and require() it.
 */
const APPLY = require('./apply');
const BASIC_START = require('./basicStart');
const { BASIC_MORE_FOLLOW_UPS } = require('./basicSwitches');

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const num = (n) => Number(n).toLocaleString('en-IN');

const CALL = { label: APPLY.CTA_LABEL, to: APPLY.PATH };

// The Basic card's own button: a small clinic starts by itself (owner, 25 Dec 2026: "in basic plan can we give download app
// button and say Run your clinic on AI within 5 minutes same thing we do on basic page"). His line and the download
// button switch on with BOTH_STORES_OPEN (basicStart.js: both stores hold a version that signs up on first open); until then
// the button opens /basic, which sends each phone to its own store. The other plans: the call.
const BASIC_PAGE = '/basic?utm_source=website&utm_medium=pricing';
const START = BASIC_START.BOTH_STORES_OPEN
  ? { line: 'Run your clinic on AI within 5 minutes.', label: 'Download the app', to: '/app?from=pricing' }
  : { line: null, label: BASIC_START.HERO.cta, to: BASIC_PAGE };

// Basic's second button (owner, 28 Dec 2026: "from our pricing page for aumy basic we need see details button which
// navigates to basic page so they can watch vsl"): /basic has the film and all that Basic does. Not shown while the first
// button itself opens /basic. No utm tags on a link inside our own site: they would replace the ad the visitor came from.
const DETAILS = BASIC_START.BOTH_STORES_OPEN ? { label: 'See details', to: '/basic' } : null;
// Pro and Ultra (the same morning: "for pro and ulta we ca send them to /start or whatever our other vsl page is"): the
// main film, with the booking under it. /start and /apply forward to it. The BM website serves it: a plain link, never <Link>.
const MAIN_FILM = { label: 'See details', to: '/call' };

// The setup fee (owner, 25 Dec 2026: "tell users no set up fee for basic if they self serve and no data to migrate for data
// migration a set up fee applies and ask to call 8007189868"). Never its amount. /basic says the same two lines.
const SETUP = {
  none: 'No setup fee when you sign up yourself.',
  // Owner, the same morning: "most of the clinics in india still use paper so they will be fine with this".
  paper: 'Still on paper? There is nothing to move.',
  move: 'Moving patient data from another software? A one-time setup fee applies.',
  call: 'Call 80071 89868',
  tel: 'tel:+918007189868',
};

const HERO = {
  eyebrow: 'Pricing',
  title: 'Simple monthly plans for your dental clinic.',
  sub: 'Any number of doctors in every plan. Choose what fits today, and move up when you grow.',
};

/** The words of Basic that depend on the free first month. `o` = src/components/BasicOffer.js. */
const basicOffer = (o) => {
  const free = o.free ? BASIC_START.freeWords(o.free) : null;
  return {
    free,
    badge: free ? 'First month free' : null,
    offer: free ? {
      title: 'The first month is free when you sign up yourself.',
      by: free.by,
      text: `${o.free.nothing_to_pay ? 'You pay nothing when you sign up.' : `You approve autopay with your UPI app and pay just ₹${o.free.approval_minor / 100}.`} After your free month, ${inr(BASIC_START.OFFER.first)} a month + GST.`,
    } : null,
  };
};
const UNREAD = basicOffer(BASIC_START.UNREAD);

// Owner 25 Dec 2026: "any plan should not have doctor restriction its just a recommendation". `who` is advice, never a limit.
const PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    who: 'Best for low-volume clinics with 1 or 2 chairs',
    line: 'No patient goes unanswered.',
    monthly: BASIC_START.OFFER.first, // ₹6,740 for every new clinic (owner, 2 Jan 2027; ₹7,000 from 30 Dec 2026)
    badge: UNREAD.badge,
    offer: UNREAD.offer,
    start: START,
    details: DETAILS,
    setup: SETUP,
    setupCall: BASIC_START.SETUP_CALL, // the short call that connects their WhatsApp, and help before it (owner, 30 Dec 2026 and 2 Jan 2027)
    includes: [
      'Your clinic software: appointments, records, prescriptions and bills',
      'Visit notes written for you: just say what you did', // owner 25 Dec 2026: "Visit notes is part of basic and Pro"
      'Every WhatsApp and call answered, day and night',
      'Visits confirmed, and missed visits booked again',
      'Every enquiry followed up until it books',
      BASIC_MORE_FOLLOW_UPS && 'Treatment followed up: advised, planned or declined',
      BASIC_MORE_FOLLOW_UPS && 'Patients called back for check‑ups and unfinished treatment',
      'Every patient checked on after treatment', // owner 25 Dec 2026: "yes add it" (was in Pro)
      'Happy patients asked for a Google review',
    ].filter(Boolean),
    chats: 500, // owner 29 Dec 2026: "reduce the basic allowance to 500 conversations and 100 voice minutes" (was 1,000)
    minutes: 100, // owner 25 Dec 2026: 100 a month (was 200)
  },
  {
    // Owner 25 Dec 2026: "3 plans and customer will pick a middle one can we have pro for 15k with lesser allowance and
    // rename existing pro to Ultra".
    id: 'pro',
    name: 'Pro',
    who: 'Best for a growing clinic',
    line: BASIC_MORE_FOLLOW_UPS ? 'Patients who stopped coming are asked to come back.' : 'Patients come back and finish their treatment.',
    monthly: 15000,
    includes: [
      'Everything in Basic',
      !BASIC_MORE_FOLLOW_UPS && 'Every advised treatment followed up until they decide',
      !BASIC_MORE_FOLLOW_UPS && 'Patients called back for their check‑ups',
      'Patients who stopped coming asked to come back',
      'A thank-you to every patient who refers someone',
      BASIC_MORE_FOLLOW_UPS && 'More WhatsApp conversations and call minutes every month',
    ].filter(Boolean),
    chats: 2000,
    minutes: 300,
    details: MAIN_FILM,
  },
  {
    // Owner, 2 Jan 2027: Ultra is the plan we recommend, and Pro beside it shows why: ₹5,000 more for twice of everything.
    id: 'ultra',
    name: 'Ultra',
    badge: 'Recommended', // never "Most popular" until it is true
    who: 'Best for a busy clinic that runs ads',
    line: 'Reach new patients, and see which ads bring bookings.',
    monthly: 20000,
    featured: true,
    morePlan: 'pro', // `dealLine` compares with this plan
    includes: [
      'Everything in Pro',
      'Facebook and Instagram ads made in Aumy, with the cost of each booking',
      'WhatsApp campaigns to your own patients',
      'Customisations for your clinic', // owner, 27 Dec 2026: "simply just mention customisations as per clinic"
    ],
    chats: 4000, // owner, 2 Jan 2027: twice Pro (was 3,000)
    minutes: 600,
    small: 'You pay your ad budget to Meta directly.',
    details: MAIN_FILM,
  },
  {
    id: 'business',
    name: 'Business',
    wide: true, // its own row under the three plans: a clinic group is a different choice
    who: 'For 2 or more clinics',
    line: 'Every clinic runs the same way.',
    monthly: 30000,
    priceNote: 'for two clinics',
    extraBranch: 12000,
    includes: [
      'Everything in Ultra, in every clinic',
      'Each clinic with its own WhatsApp and phone number, timings and prices',
      'One login and one bill for all your clinics',
      'The Aumy assistant for your staff',
    ],
    chats: 4000, // owner, 2 Jan 2027: the same as Ultra, for each clinic (was 3,000)
    minutes: 600,
    perBranch: true,
  },
];

const PER_MONTH = '/ month';
const GST_NOTE = '+ GST';
const priceNote = (p) => [GST_NOTE, p.priceNote].filter(Boolean).join(', ');
const extraLine = (p) => (p.extraBranch ? `Each extra clinic: ${inr(p.extraBranch)} a month + GST.` : null);
/** "Only ₹5,000 more than Pro: …" (owner, 2 Jan 2027). Worked out from the two plans: "twice" is said only while it is true. */
const dealLine = (p) => {
  const less = PLANS.find((x) => x.id === p.morePlan);
  if (!less || p.chats !== less.chats * 2 || p.minutes !== less.minutes * 2) return null;
  return `Only ${inr(p.monthly - less.monthly)} more than ${less.name}: twice the conversations, twice the call minutes, ads and campaigns.`;
};
const offerWords = (p) => [p.offer.title, p.offer.by, p.offer.text].filter(Boolean).join(' ');
// One sentence for search engines and AI assistants.
const setupLine = (p) => (p.setup ? `${p.setup.none} ${p.setup.paper} ${p.setup.move}` : 'A one-time setup fee is agreed on the call.');
const usageLine = (p) =>
  `${num(p.chats)} WhatsApp conversations and ${num(p.minutes)} call minutes a month${p.perBranch ? ', for each clinic' : ''}.`;

// The three straight answers under the plans.
const NOTES = [
  { title: 'Busy month? No extra bill.', text: 'Aumy keeps answering and you pay the same. If you go over your limit two months in a row, you move to the next plan.' },
  { title: 'WhatsApp fees at cost.', text: 'WhatsApp charges a small fee for some messages. We pass it on at cost and add nothing.' },
  { title: 'Setup fee: only when we do it for you.', text: 'Basic has no setup fee when you sign up yourself. If we move your data, or set up Pro, Ultra or Business and train your team, there is a one-time fee. We agree it on a call first.' },
];

const FAQS = [
  { q: 'Which plan fits my clinic?', a: `Every plan works for any number of doctors. Basic is best for a low-volume clinic with 1 or 2 chairs. If you also want ${BASIC_MORE_FOLLOW_UPS ? 'patients who stopped coming asked to come back, and more WhatsApp conversations and call minutes' : 'advised treatment followed up and patients called back for their check‑ups'}: Pro. If you want ads and campaigns, or your clinic is very busy: Ultra. Two or more clinics: Business. If you are not sure, Jayesh will tell you on the call.` },
  { q: 'What counts as a WhatsApp conversation?', a: 'One patient on one day is one conversation, however many messages they send that day.' },
  { q: 'What happens if we go over the limit?', a: 'Aumy keeps answering your patients and there is no extra charge for that month. If it happens two months in a row, you move to the next plan, and we tell you in writing before that.' },
  { q: 'Is there a setup fee?', a: 'Not on Basic, when you sign up yourself and have no patient data to move. If you want us to move your data from another software, a one-time setup fee applies: call 80071 89868. Pro, Ultra and Business have a one-time setup fee. It covers moving your data, setting up your WhatsApp and calls, and training your team. We agree it on the call with Jayesh, before anything starts.' },
  { q: 'Is GST included?', a: 'No. GST at 18% is added to every price on this page.' },
  { q: 'Is there a contract?', a: 'No contract for Basic when you sign up for it yourself: you accept our online terms. Pro, Ultra and Business: a written service agreement, with its notice and cancellation terms.', link: { label: 'Read our Cancellation & Refund policy', to: '/refund' } },
];
/** The free first month: the same rules as on /basic (basicStart.js freeWords). */
const freeFaqs = ({ free }) => (free ? [
  { q: 'Is the first month of Basic free?', a: `Yes, for every clinic that signs up itself${free.day ? ` by ${free.day}` : ''}. ${free.rules.approve} ${free.rules.month} ${free.rules.then} ${free.rules.one}` },
  { q: 'How do I stop Basic before my free month ends?', a: free.rules.stop },
] : []);
const withFree = (b) => FAQS.slice(0, 1).concat(freeFaqs(b), FAQS.slice(1));

const FINAL = {
  title: 'See which plan fits your clinic.',
  sub: 'Book a call with Jayesh. He looks at your clinic and answers your questions.',
};

const description = ({ free }) => `Aumy plans for dental clinics: ${PLANS.map((x) => `${x.name} ${inr(x.monthly)}`).join(', ').replace(/, (?=\S+ \S+$)/, ' and ')} a month + GST. ${free
  ? `Basic: the first month is free when you sign up yourself${free.day ? ` by ${free.day}` : ''}.`
  : 'Clinic software, and every WhatsApp and call answered.'}`;
const SEO = {
  title: 'Aumy Pricing: Dental Clinic Software Plans in India | AUM AI',
  description: description(UNREAD),
};

/** The page as Aumy's own answer has it (src/pages/PricingPage.js). Everything else here is the page before that answer. */
const pricingFor = (o) => {
  const b = basicOffer(o);
  const basic = Object.assign({}, PLANS[0], { badge: b.badge, offer: b.offer });
  return { PLANS: [basic].concat(PLANS.slice(1)), FAQS: withFree(b), description: description(b) };
};

// One line for llms.txt and anywhere a plain-text summary is needed.
const SUMMARY =
  PLANS.map((p) => `${p.name} (${p.who.charAt(0).toLowerCase()}${p.who.slice(1)}): ${inr(p.monthly)} a month ${priceNote(p)}, ${usageLine(p).replace(/\.$/, '')}${p.extraBranch ? `, each extra clinic ${inr(p.extraBranch)} a month + GST` : ''}`).join('. ')
  + (UNREAD.free ? `. The first month of Basic is free for a clinic that signs up itself${UNREAD.free.day ? ` by ${UNREAD.free.day}` : ''}. It pays nothing when it signs up. Each clinic gets one free month` : '')
  + '. Basic has no setup fee when the clinic signs up by itself and has no data to move; moving data from another software has a one-time setup fee (call 80071 89868). Pro, Ultra and Business have a one-time setup fee, agreed on the call. No extra charge for going over a limit; two months in a row over it means moving to the next plan.';

module.exports = {
  inr, CALL, HERO, PLANS, PER_MONTH, GST_NOTE, priceNote, extraLine, usageLine, dealLine, setupLine, SETUP, NOTES, FAQS: withFree(UNREAD), FINAL, SEO, SUMMARY, pricingFor, offerWords,
};
