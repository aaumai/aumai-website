/**
 * /basic: the page the "Aumy is now for one-chair clinics too" ads open (owner, 24 Dec 2026: "land them to a page where
 * they can download the aumy app on android and playstore", then the same evening: clinic details, registration event,
 * Razorpay, purchase event). One job on the page: start Aumy Basic.
 *
 * ONE copy of the words, read by src/pages/BasicStart.js and scripts/prerender.js. Rules: outcomes only, no product
 * screens, no clinic count, no price in the ad. The plan's price is NOT written here: the page links to /pricing#basic
 * (src/data/pricing.js is the only place a price lives) unless SHOW_PRICE is switched on, which is the owner's decision.
 *
 * `module.exports` on purpose: the prerender script is plain Node.
 */

// Basic sign-up opens on the owner's word, after his own test payment. While false the button goes to the short form on
// this page that takes a place (PLACE), so an early visitor never meets a closed door.
const SIGNUP_OPEN = false;
// The app version a new clinic can sign up in is in BOTH stores. While false nothing on the site sends a new clinic to the
// stores: until then a fresh download opens the old welcome screen, where nobody can sign up (checked 25 Dec 2026).
const APP_SIGNUP_OPEN = false;
// The iPhone app is back on the App Store since 24 Dec 2026. Set false only if https://apps.apple.com/in/app/aumy/id6780580041
// ever stops opening (the yearly Apple membership is due about 24 Dec 2027).
const APP_STORE_LIVE = true;
// Owner decides: false = "See the price" link, true = the price line under the button, taken from pricing.js.
const SHOW_PRICE = true; // owner, 24 Dec 2026: "clearly mention in our offer" the price for the first 25 clinics

const SIGNUP_URL = 'https://aumy.aumai.co.in/signup?plan=basic';

const HERO = {
  eyebrow: 'By popular demand',
  title: 'Aumy is now for one-chair clinics too.',
  // Owner, 24 Dec 2026: people should "always feel its very easy and they are just few clicks away from running their
  // entire clinic on AI". No warnings and no conditions on this page.
  sub: 'You are a few clicks away from running your whole clinic on AI. Even if it is just you and one assistant.',
  cta: 'Start with Aumy Basic',
  ctaClosed: 'Take my place',
  // The "download the app" ads open this page too (owner, 24 Dec 2026). Sign-up comes first: it carries the ad's click.
  appNote: 'Sign up here, then open the app on Android or iPhone.',
  price: 'See what Basic costs',
};

// Owner, 24 Dec 2026: "first 25 clinics get it for 5000 per month for life" (replaces 12 months, then 7,000); after the 25
// places everyone pays the public price. OFFER_ON goes to false when all 25 places are taken.
const OFFER_ON = true;
const OFFER = {
  places: 25, first: 5000,
  // A partner programme has reserved 15 of the 25 places as a block (owner, 24 Dec 2026; its clinics are not chosen yet).
  // Every clinic that saves a place on the page adds one (owner, same evening: "increase the live counter from 15 to 16
  // and so on"); the live number comes from src/components/BasicPlaces.js. This one is only the starting point.
  reserved: 15,
  title: 'The first 25 clinics pay half. For life.',
  line: 'a month, for life',
  demand: 'Nearly 200 small clinics asked us for Aumy in the last three months.',
  after: 'From clinic number 26, Basic is',
  gst: 'All prices are per clinic, + 18% GST.',
  full: 'All 25 places are taken.',
  fullLine: 'Join the waiting list. If a place opens up, the next clinic on the list gets it.',
};

// The form shown while SIGNUP_OPEN is false. Say plainly that sign-up is about to open: the ads run before it does.
const PLACE = {
  title: 'Take your place',
  intro: 'Sign-up opens very soon. Leave your details and we will WhatsApp you the moment it opens.',
  submit: 'Take my place',
  busy: 'Saving...',
  consent: 'We will only use this to set up Aumy with you, on WhatsApp, phone or email.',
  badMobile: 'Please check the WhatsApp number. It should have 10 digits.',
  error: 'That did not go through. Please try again, or WhatsApp us on 80071 89868.',
  doneTitle: 'Your place is saved.',
  done: 'Aumy for ₹5,000 a month (+ 18% GST), for life. We will WhatsApp you as soon as sign-up opens, so you can start.',
  fullTitle: 'Join the waiting list',
  fullIntro: 'All 25 places are taken. Leave your details and we will WhatsApp you if one opens up.',
  fullSubmit: 'Join the waiting list',
  fullDoneTitle: 'You are on the waiting list.',
  fullDone: 'We will WhatsApp you if a place opens up.',
  service: 'Aumy Basic: place',
};

const OUTCOMES = [
  { title: 'Your clinic answers 24/7.', text: 'Every WhatsApp and every call gets a reply, even while you are treating a patient or fast asleep.' },
  { title: 'Reminders go out by themselves.', text: 'Visits get confirmed, and missed visits get booked again.' },
  { title: 'Every enquiry, followed up.', text: 'Nobody who asked about treatment is forgotten.' },
  { title: 'Your whole clinic, in one place.', text: 'Appointments, patient records, prescriptions and bills, on your phone or computer.' },
  { title: 'Google reviews, asked for you.', text: 'Happy patients get a gentle ask, at the right time.' },
];

const STEPS = {
  title: 'A few clicks, and your clinic runs on AI.',
  items: [
    { title: 'Sign up', text: 'A few details about you and your clinic.' },
    { title: 'Pay for your first month', text: 'Safely, through Razorpay. You get a GST invoice.' },
    { title: 'Switch Aumy on', text: 'Your messages, reminders and follow-ups are already set up for you. Connect your WhatsApp and phone, and Aumy starts answering.' },
  ],
};

// No "Before you start" box here (owner, 24 Dec 2026: "scary and will drive the users away"; a dentist who had just
// installed WhatsApp Business connected at once). WhatsApp Business is explained inside set-up, at the step that needs it.

// Owner, 24 Dec 2026: "you start with basic and as your clinic grows we move you to pro which unlocks more superpowers",
// "so user should not think anybody as alternative as aumy basic becomes their path to aumy pro". Every line under Pro
// is in the Pro plan (src/data/pricing.js). The change of plan keeps the same account, so nothing is moved.
const GROW = {
  title: 'Start with Basic. Grow into Pro.',
  lead: 'You never have to change your software again.',
  now: { label: 'Today', name: 'Aumy Basic', text: 'Every call and WhatsApp answered. Visits confirmed. Missed visits and enquiries followed up.' },
  next: {
    label: 'When your clinic grows', name: 'Aumy Pro', intro: 'Unlocks more superpowers:',
    items: ['Patients called back for their check-ups', 'Advised treatment followed up until they decide', 'A caring message after every visit', 'Campaigns to all your patients'],
  },
  foot: 'Same app, same patients, same team. Nothing to move and nothing to learn again.',
};

const APP = {
  title: 'Then take your clinic with you',
  text: 'Aumy works in your browser and in the app. Sign in with the same mobile number.',
  iosSoon: 'iPhone app: back on the App Store shortly. Until then, use Aumy in your browser.',
};

const FIT = {
  title: 'Bigger clinic?',
  text: 'Basic is for one dental clinic with up to 3 doctors. For more doctors or branches,',
  link: 'book a call with Jayesh',
};

const FINAL = { title: 'Small clinic. Big-clinic care.' };

const SEO = {
  title: 'Aumy Basic: for one and two chair dental clinics | AUM AI',
  description: 'Aumy is now for one-chair dental clinics too. Every WhatsApp and call answered, reminders sent, every enquiry followed up.',
};

module.exports = {
  SIGNUP_OPEN, APP_SIGNUP_OPEN, APP_STORE_LIVE, SHOW_PRICE, SIGNUP_URL, HERO, OUTCOMES, OFFER_ON, OFFER, PLACE, STEPS, GROW, APP, FIT, FINAL, SEO,
};
