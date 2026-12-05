/**
 * /start: the website form a Meta ad sends dental clinic owners to (owner, 5 Dec 2026: "Yes, build it"). The Meta
 * instant form "serious-leads form v2" asked here, in its order and words (checked against real BM form leads, 5 Dec),
 * then straight to the person's own video + booking page (aumai.co.in/call/<ref>), where watch time is tracked per person.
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
  description: 'For dental clinic owners with a front desk. Answer a few short questions, watch our video, then pick a time for a call with Jayesh.',
};

const HERO = {
  eyebrow: 'For dental clinic owners with a front desk',
  title: OFFER.headline,
  // The approved ad hook, then the outcome block's line (owner, 3 Dec 2026).
  hook: 'Still chasing your staff every day?',
  outcome: OUTCOME.line,
  next: 'Answer a few short questions. Next, you watch our video and pick a time for a call with Jayesh.',
  // Owner-approved filter (24 Nov 2026, /apply): keep exactly.
  filter: 'Please fill this only if you’re serious about putting this in place in your clinic.',
};

// The contact boxes, in the instant form's order (Full name, Phone, Email, then Company name = clinic, City).
const FIELDS = {
  name: { label: 'Full name', placeholder: 'Dr. Asha Kulkarni' },
  phone: { label: 'WhatsApp number', placeholder: '98765 43210', hint: 'Your reminders come here.' },
  email: { label: 'Email', placeholder: 'you@yourclinic.com', hint: 'The meeting invite comes here.' },
  clinic: { label: 'Clinic name', placeholder: 'Smile Dental Studio' },
  city: { label: 'City', placeholder: 'Pune' },
};

// The four questions: the instant form's words (the same as /apply). The problem question takes several answers here
// (owner, 5 Dec 2026: multi-select, at least one); the Meta instant form keeps one.
const QUESTIONS = APPLY.QUESTIONS;
const PROBLEM_HINT = 'Tick all that apply.';
const DECISION_OPTIONS = APPLY.DECISION_OPTIONS;
const CHAIR_OPTIONS = APPLY.CHAIR_OPTIONS;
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
  email: 'Please type your email, like you@yourclinic.com.',
  clinic: 'Please type your clinic’s name.',
  city: 'Please type your city.',
  decision_maker: 'Please tell us whether you are the clinic owner or a decision-maker.',
  chairs: 'Please choose how many dental chairs you have.',
  problems: 'Please tick at least one problem.',
  timeline: 'Please choose when you would like to start.',
};

const SUBMIT = 'Continue to the video';
const SUBMITTING = 'Opening your video…';
const ERROR = APPLY.ERROR;
const PRIVACY = APPLY.PRIVACY;
const PROOF = OFFER.proof;
const SCARCITY = OFFER.scarcity;
// Not the decision-maker, or just exploring: the same polite open door as /apply (WhatsApp first, never the masterclass).
const THANKS_WHATSAPP = APPLY.THANKS_MASTERCLASS;
const WHATSAPP_URL = APPLY.MASTERCLASS_URL;

module.exports = {
  PATH, SEO, HERO, FIELDS, QUESTIONS, PROBLEM_HINT, DECISION_OPTIONS, CHAIR_OPTIONS, PROBLEM_OPTIONS, TIMELINES, CHECKS,
  SUBMIT, SUBMITTING, ERROR, PRIVACY, PROOF, SCARCITY, THANKS_WHATSAPP, WHATSAPP_URL,
};
module.exports.default = module.exports;
