/**
 * Skin and Hair Clinics waitlist (owner 2026-12-01). Aumy is sold to dental clinics; this only collects the names of
 * skin and hair clinic owners who want to hear when it opens for them. The dental headline and every other page stay
 * as they are. Two quiet entry points open one small form: a thin top banner above the navigation (closeable) and one
 * line above the footer, on every page.
 * ONE copy of the words: the React components (src/components/SpecialtyWaitlist.js) and the crawler HTML
 * (scripts/prerender.js). The form posts to aumai-site-backend POST /api/aumai/waitlist, which stores it, emails the
 * owner and forwards it to BM (Form filled, tagged "Skin & Hair waitlist", no automatic messages). No date, no price.
 *
 * `module.exports` on purpose: prerender.js is plain Node.
 */

const BANNER = { text: 'Aumy is coming to Skin and Hair Clinics.', link: 'Join the waitlist →' };
const FOOTER_LINE = { text: 'Run a Skin and Hair Clinic? Aumy is coming to you.', link: 'Join the waitlist', end: '.' };

const FORM = {
  title: 'Skin and Hair Clinics waitlist',
  intro: 'Leave your details and we will tell you when Aumy opens for your clinic.',
  submit: 'Join the waitlist',
  busy: 'Sending…',
  error: 'That did not go through. Please try again, or WhatsApp us on 80071 89868.',
  privacy: 'We use these details only to tell you when Aumy opens for your clinic.',
};

const THANKS = "Thanks, we'll tell you when Aumy opens for Skin and Hair Clinics.";

// Keys match aumai-site-backend routes/waitlist.js and BM's specialty-waitlist.logic.ts.
const CLINIC_TYPES = [
  { value: 'skin', label: 'Skin / dermatology' },
  { value: 'hair', label: 'Hair / hair transplant' },
  { value: 'skin_hair', label: 'Skin and hair' },
  { value: 'aesthetic', label: 'Aesthetic / cosmetic' },
  { value: 'other', label: 'Other' },
];

// The banner's "closed" flag for this visitor (localStorage).
const BANNER_KEY = 'aumai_skin_hair_waitlist_bar';

module.exports = { BANNER, FOOTER_LINE, FORM, THANKS, CLINIC_TYPES, BANNER_KEY };
module.exports.default = module.exports;
