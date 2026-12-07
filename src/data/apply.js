/**
 * /apply: the call form for serious clinic owners (owner 2026-11-24, replaces the 22 Nov "by application, we reply
 * within 48 hours" page). Four questions (the problem question added 3 Dec 2026), then a booking button for a call with
 * Jayesh (no call length anywhere, owner 3 Dec 2026), or (not the decision-maker, or just exploring) a polite open door to WhatsApp, where they are
 * qualified. Since 3 Dec 2026 never the masterclass (owner: "Stop the masterclass … we focus only on Aumy"; the page stays
 * live for members, unlinked); the backend's answer kind is still called 'masterclass'.
 * ONE copy of the words: the React page (src/pages/ApplyPage.js) and the crawler HTML (scripts/prerender.js).
 * The form posts to aumai-site-backend POST /api/aumai/apply, which stores it, emails the owner, forwards it to BM
 * and answers next: { kind: 'book' | 'masterclass', url }. No price except BUDGET below (1 or 2 chairs only).
 *
 * `module.exports` on purpose: prerender.js is plain Node.
 */

const PATH = '/apply';

const SEO = {
  title: 'Book a Call with Jayesh | AUM AI',
  description: 'Aumy is for dental clinic owners who want to run their clinic on a proper system: every enquiry answered, every patient followed up. Four short questions, then pick a time for a call with Jayesh.',
};

const HERO = {
  eyebrow: 'For dental clinic owners',
  title: 'Book a call with Jayesh.',
  // Owner-approved wording (24 Nov 2026): keep exactly.
  intro: 'Aumy is for clinic owners who want to run their clinic on a proper system: every enquiry answered, every patient followed up. Please fill this only if you’re serious about putting this in place in your clinic.',
};

// The four questions. Values are what the backend stores (aumai-site-backend routes/apply.js uses the same keys).
const QUESTIONS = {
  decision_maker: 'Are you the clinic owner or a decision-maker?',
  chairs: 'How many dental chairs do you have?',
  problem: 'Which problem do you most want solved soon?',
  timeline: 'When would you like to start?',
};
// The problem question (owner, 3 Dec 2026): the SAME question and options as the Meta lead form (v3), so a website lead
// qualifies for Meta by the same rule (aumy-bm-api capi-lead-rule.logic META_FORM_PROBLEM_OPTIONS). The value is the
// option text: the backend and BM accept only these.
const PROBLEM_OPTIONS = [
  'Missed calls after clinic hours', 'Slow WhatsApp replies', 'Recalls not sent on time', 'Unfinished treatments',
  'No-shows and cancellations', 'Not enough new patients', 'Not found on Google or ChatGPT', 'Something else',
].map((label) => ({ value: label, label }));
const DECISION_OPTIONS = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];
const CHAIR_OPTIONS = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3_5', label: '3–5' },
  { value: '6_plus', label: '6+' },
];
// 1 or 2 chairs (owner, 7 Dec 2026): the yearly figure, asked under the chairs answer, first-year wording the same day, from the words he approved for WhatsApp
// (3 Dec). Yes: the form goes on. No: it stops with an open door, nothing is sent. The one price on the site: shown only
// after tapping 1 or 2, never in the crawler HTML (prerender.js does not read this).
const BUDGET = {
  for: ['1', '2'],
  question: 'One thing to be clear on first: the investment for this comes to around ₹3 to 4 lakh for the first year. Would that work for you?',
  options: [{ value: 'yes', label: 'Yes, that works' }, { value: 'no', label: 'No, not right now' }],
  check: 'Please choose Yes or No.',
  no: 'Thank you for letting us know. Whenever you’re ready, just message us on WhatsApp.',
  noButton: 'WhatsApp us',
};
const asksBudget = (form) => BUDGET.for.includes(form.chairs);

const TIMELINES = [
  { value: 'this_month', label: 'This month' },
  { value: 'next_3_months', label: 'Next 3 months' },
  { value: 'exploring', label: 'Just exploring' },
];

// The clinic website box (owner 2026-12-01: "we want clinic website to be compulsory", as a switch). BM Settings → Call
// booking page → "Clinic website required" (src/data/bookingConfig.js, website_required; on by default and when BM
// cannot be reached): on → required, off → optional. Same rule and words as BM's booking page (aumy-bm-api
// booking-guard.logic.ts checkWebsite): "clinic.com" / "www.clinic.in" are fine and go out as https://….
const WEBSITE = {
  label: 'Clinic website',
  optional: '(optional)',
  placeholder: 'yourclinic.com',
  required: "Please add your clinic's website so we can look at it before the call.",
  wrong: 'That website does not look right. Please type it like yourclinic.com.',
  wrongOptional: 'That website does not look right. Leave it empty if you prefer.',
};

/** "clinic.com" / "www.clinic.com" / "https://…" → { value: 'https://…' }; empty → { value: '' }; else { error }. */
function checkWebsite(raw, required) {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s) return required ? { error: WEBSITE.required } : { value: '' };
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (/\s/.test(s) || !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname)) throw new Error('host');
    u.protocol = 'https:';
    return { value: u.toString().replace(/\/$/, '').slice(0, 200) };
  } catch (e) {
    return { error: required ? WEBSITE.wrong : WEBSITE.wrongOptional };
  }
}

/** The crawler HTML's line under the four questions (scripts/prerender.js). */
const alsoAsked = (websiteRequired) => (websiteRequired
  ? 'Plus your name, clinic, city, WhatsApp number and clinic website (email optional).'
  : 'Plus your name, clinic, city and WhatsApp number (email and clinic website optional).');

const SUBMIT = 'Continue';
const ERROR = 'Something went wrong. Please try again, or WhatsApp us on 80071 89868.';
const PRIVACY = 'Your answers stay with us and are used only to prepare for your call.';

// What the page shows after the form. Book: owner-approved wording (24 Nov 2026; call length dropped 3 Dec 2026).
const THANKS_BOOK = {
  title: 'Thank you. Pick a time for a call with Jayesh.',
  button: 'Book a call',
  small: 'Please book only a time you can keep. If you miss the call without letting us know, we won’t be able to offer another slot.',
};
// Not the decision-maker, or just exploring (the backend's kind 'masterclass'): since 3 Dec 2026 a polite open door to
// WhatsApp, nothing pushed (owner: even a 1-chair clinic may book "only after qualification on WhatsApp or the setter call").
const THANKS_MASTERCLASS = {
  title: 'Thank you. Let’s talk on WhatsApp first.',
  body: 'Aumy works best for clinics with a team at the front desk. If you’re looking to start this month, message us on WhatsApp and we’ll take it from there.',
  button: 'WhatsApp us',
};

// Used only when the server's answer has no `next` (the server decides first, with the same rule).
// Any link to the booking page goes through withVslSession() (src/utils/vslWatch.js): it carries the VSL watch session
// as ?vs=, so watching here counts for the person who books (ApplyPage does this; a new direct link must too).
// Since 4 Dec 2026 (owner picker) the booking page is served here, at aumai.co.in/call (nginx proxies it to BM web);
// bm.aumyai.com/call 301s to it.
const BOOK_URL = 'https://aumai.co.in/call';
// Kept under its old name (the backend's kind): the open door goes to WhatsApp, never to the masterclass.
const MASTERCLASS_URL = 'https://wa.me/918007189868';

// The words on every "call with Jayesh" button (they all link to /apply): services.js and ScorecardPage.js read it.
const CTA_LABEL = 'Book a call with Jayesh';

module.exports = {
  PATH, SEO, HERO, QUESTIONS, DECISION_OPTIONS, CHAIR_OPTIONS, BUDGET, asksBudget, PROBLEM_OPTIONS, TIMELINES, WEBSITE, checkWebsite, alsoAsked, SUBMIT, ERROR, PRIVACY,
  THANKS_BOOK, THANKS_MASTERCLASS, BOOK_URL, MASTERCLASS_URL, CTA_LABEL,
};
module.exports.default = module.exports;
