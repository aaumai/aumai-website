/**
 * /start: the website form a Meta ad sends dental clinic owners to (owner, 5 Dec 2026: "Yes, build it"). The Meta
 * instant form "serious-leads form v2" asked here, in its order and words (checked against real BM form leads, 5 Dec),
 * then straight to the person's own video + booking page (aumai.co.in/call/<ref>), where watch time is tracked per person.
 *
 * VIDEO FIRST since 5 Dec 2026 ~20:15 (owner, after a phone test: 34 of 64 in-app visitors left within 15 s, nobody
 * pressed Continue): who it is for, then the Aumy sales video (the home page's player and watch tracking), then ONE
 * button "Book a call with Jayesh" that opens a short form (the four questions, then name and WhatsApp; email optional),
 * then straight to the times on /call/<ref>?watched=1 (no second video).
 *
 * ONE copy of the words: the React page (src/pages/StartPage.js) and the crawler HTML (scripts/prerender.js, noindex,
 * not in the sitemap: this page is for ad traffic only). Words follow the marketing rules: no price, no feature list,
 * never a clinic count, "a call with Jayesh" (no length), no masterclass. Headline, outcome line, proof and scarcity are
 * the owner's approved words (src/data/offer.js); the filter line is his /apply wording (24 Nov 2026).
 *
 * The form posts to aumai-site-backend POST /api/aumai/apply with form 'website_form' and an `ad` block (UTM, ad ids,
 * landing page, ad click, event id); the backend forwards it to BM (source 'website', website_form). Answer values are
 * the backend's keys (the same as /apply: src/data/apply.js).
 *
 * `module.exports` on purpose: prerender.js is plain Node.
 */
const { OFFER, OUTCOME } = require('./offer');
const APPLY = require('./apply');

const PATH = '/start';

const SEO = {
  title: 'Stress-free dentistry · a call with Jayesh | Aumy',
  description: 'For dental clinic owners with a front desk. Watch our video, answer a few short questions, then pick a time for a call with Jayesh.',
};

const HERO = {
  eyebrow: 'For dental clinic owners with a front desk',
  title: OFFER.headline,
  // The approved ad hook, then the outcome block's line (owner, 3 Dec 2026).
  hook: 'Still chasing your staff every day?',
  outcome: OUTCOME.line,
  // Under the video (video first, owner 5 Dec 2026 ~20:15): the one button, and what it opens.
  book: 'Book a call with Jayesh',
  formTitle: 'A few quick questions',
  next: 'Then you pick a time for your call with Jayesh.',
  // Owner-approved filter (24 Nov 2026, /apply): keep exactly.
  filter: 'Please fill this only if you’re serious about putting this in place in your clinic.',
};

// Who they are, after the four questions (owner, 5 Dec 2026 ~20:15: name and WhatsApp; email optional, "WhatsApp number
// is enough"; no clinic or city on this form, the call finds them).
const FIELDS = {
  name: { label: 'Full name', placeholder: 'Dr. Asha Kulkarni' },
  phone: { label: 'WhatsApp number', placeholder: '98765 43210', hint: 'Your call reminders come here.' },
  email: { label: 'Email (optional)', placeholder: 'For the meeting invite' },
};
// "Something else" ticked: a short box in their words (owner, 5 Dec 2026), optional, at most 120 characters.
const OTHER = { label: 'What else? (optional)', placeholder: 'In a few words', max: 120 };

// The four questions: the instant form's words (the same as /apply). The problem question takes several answers here
// (owner, 5 Dec 2026: multi-select, at least one); the Meta instant form keeps one.
const QUESTIONS = APPLY.QUESTIONS;
const PROBLEM_HINT = 'Tick all that apply.';
const DECISION_OPTIONS = APPLY.DECISION_OPTIONS;
const CHAIR_OPTIONS = APPLY.CHAIR_OPTIONS;
// 1 or 2 chairs: the yearly figure (owner, 7 Dec 2026), the same words as /apply.
const { BUDGET, asksBudget } = APPLY;
// The instant form's order (owner's brief, 5 Dec 2026). Values are the option text; the backend accepts only these.
const PROBLEM_OPTIONS = [
  'Missed calls after clinic hours', 'Not enough new patients', 'No-shows and cancellations', 'Slow WhatsApp replies',
  'Recalls not sent on time', 'Unfinished treatments', 'Not found on Google or ChatGPT', 'Something else',
].map((label) => ({ value: label, label }));
const TIMELINES = APPLY.TIMELINES;

// What the page says when a box is left empty or looks wrong (the server says the same for anything it refuses).
const CHECKS = {
  name: 'Please type your full name.',
  phone: 'Please type your WhatsApp number, 10 digits, like 98765 43210.',
  email: 'That email does not look right. Leave it empty if you prefer.',
  decision_maker: 'Please tell us whether you are the clinic owner or a decision-maker.',
  chairs: 'Please choose how many dental chairs you have.',
  problems: 'Please tick at least one problem.',
  timeline: 'Please choose when you would like to start.',
};

const SUBMIT = 'See the times for your call';
const SUBMITTING = 'Opening the times…';
const ERROR = APPLY.ERROR;
const PRIVACY = APPLY.PRIVACY;
const PROOF = OFFER.proof;
const SCARCITY = OFFER.scarcity;
// Not the decision-maker, or just exploring: the same polite open door as /apply (WhatsApp first, never the masterclass).
const THANKS_WHATSAPP = APPLY.THANKS_MASTERCLASS;
const WHATSAPP_URL = APPLY.MASTERCLASS_URL;

module.exports = {
  PATH, SEO, HERO, FIELDS, OTHER, QUESTIONS, PROBLEM_HINT, DECISION_OPTIONS, CHAIR_OPTIONS, BUDGET, asksBudget, PROBLEM_OPTIONS, TIMELINES, CHECKS,
  SUBMIT, SUBMITTING, ERROR, PRIVACY, PROOF, SCARCITY, THANKS_WHATSAPP, WHATSAPP_URL,
};
module.exports.default = module.exports;
