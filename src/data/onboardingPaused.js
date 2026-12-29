/**
 * "New onboardings are paused": the banner and the waitlist form. PARKED, the switch is OFF.
 *
 * The owner asked for it on 29 Dec 2026 ("a banner saying due to higher demand then expected we are pausing all new
 * onboardings until furteher notice … and give a form to join waitlist"; "Only the banner and form": every start and "Book a
 * call" button and self sign-up stay). The same evening he let the Basic campaign run and sign-ups go on, so it waits here.
 *
 * ONBOARDING_PAUSED = the one switch.
 *   true   the banner on top of every page, its waitlist window, the page /waitlist, its line in sitemap.xml and llms.txt.
 *   false  none of that: every page is as it is without the pause, and /waitlist sends its visitor to the home page.
 * Build and deploy after changing it: the prerendered pages carry it too.
 *
 * BEFORE switching it on: the site backend must take these entries first. Today POST /api/aumai/waitlist answers 400 to
 * clinic_type 'dental'. What it and BM need is listed in the pull request that added this file. And no ad may send people to
 * a page that says onboarding is paused.
 *
 * ONE copy of the words: the React components (src/components/OnboardingPaused.js, src/pages/WaitlistPage.js) and the
 * crawler HTML (scripts/prerender.js, scripts/seo-files.js). Rules for the words: no date, no price, no promise of a place or
 * of an order in the queue.
 *
 * `module.exports` on purpose: the prerender scripts are plain Node.
 */
const ONBOARDING_PAUSED = false;

const PATH = '/waitlist';

const BANNER = {
  text: 'Due to higher demand than expected, we are pausing all new onboardings until further notice.',
  button: 'Join the waitlist',
};

const FORM = {
  title: 'Join the Aumy waitlist',
  intro: 'Leave your details. We will message you when we open again.',
  submit: 'Join the waitlist',
  busy: 'Sending…',
  error: 'That did not go through. Please try again, or WhatsApp us on 80071 89868.',
  privacy: 'We use these details only to message you about Aumy.',
};

const THANKS = 'You are on the waitlist. We will message you when we open again.';

// The keys the site backend is to accept.
const CLINIC_TYPE = 'dental';
const CHAIRS = {
  label: 'Number of chairs',
  options: [
    { value: '1', label: '1' },
    { value: '2', label: '2' },
    { value: '3+', label: '3 or more' },
    { value: 'opening_soon', label: 'Opening soon' },
  ],
};

const SEO = {
  title: 'Join the Aumy waitlist | AUM AI',
  description: 'New onboardings for Aumy are paused until further notice. Leave your clinic’s details and we will message you when we open again.',
};

const LLMS_LINE = 'New onboarding is paused until further notice, because of higher demand than expected. Dental clinics can join the waitlist';

// Never here: the masterclass members' pages and our own admin screens (nobody there is a new clinic).
const NO_BANNER = /^\/(masterclass|masterclass-admin|scorecard-admin|aumaianalytics|dabbewaala)(\/|$)/;
const showsBanner = (path) => ONBOARDING_PAUSED && !NO_BANNER.test(path);
/** On /waitlist the form is the page itself, so the banner there has no button of its own. */
const showsButton = (path) => !/^\/waitlist(\/|$)/.test(path);

module.exports = { ONBOARDING_PAUSED, PATH, BANNER, FORM, THANKS, CLINIC_TYPE, CHAIRS, SEO, LLMS_LINE, NO_BANNER, showsBanner, showsButton };
module.exports.default = module.exports;
