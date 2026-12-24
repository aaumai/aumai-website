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

// Basic sign-up opens on the owner's word, after his own test payment. While false the button books a call instead, so
// an early visitor never meets a closed door.
const SIGNUP_OPEN = false;
// The iPhone app is back on the App Store since 24 Dec 2026. Set false only if https://apps.apple.com/in/app/aumy/id6780580041
// ever stops opening (the yearly Apple membership is due about 24 Dec 2027).
const APP_STORE_LIVE = true;
// Owner decides: false = "See the price" link, true = the price line under the button, taken from pricing.js.
const SHOW_PRICE = false;

const SIGNUP_URL = 'https://aumy.aumai.co.in/signup?plan=basic';

const HERO = {
  eyebrow: 'By popular demand',
  title: 'Aumy is now for one-chair clinics too.',
  sub: 'Your patients get an answer day and night, and nobody is forgotten. Even if your clinic is just you and one assistant.',
  cta: 'Start with Aumy Basic',
  ctaClosed: 'Book a call with Jayesh',
  price: 'See what Basic costs',
};

const OUTCOMES = [
  { title: 'Your clinic answers 24/7.', text: 'Every WhatsApp and every call gets a reply, even while you are treating a patient or fast asleep.' },
  { title: 'Reminders go out by themselves.', text: 'Visits get confirmed, and missed visits get booked again.' },
  { title: 'Every enquiry, followed up.', text: 'Nobody who asked about treatment is forgotten.' },
  { title: 'Your whole clinic, in one place.', text: 'Appointments, patient records, prescriptions and bills, on your phone or computer.' },
  { title: 'Google reviews, asked for you.', text: 'Happy patients get a gentle ask, at the right time.' },
];

const STEPS = {
  title: 'Three steps to start',
  items: [
    { title: 'Tell us about your clinic', text: 'Your name, clinic, address, mobile and email.' },
    { title: 'Pay for your first month', text: 'Safely, through Razorpay. You get a GST invoice.' },
    { title: 'Open the app and set it up', text: 'One step at a time: your timings, your WhatsApp, your phone number.' },
  ],
};

// Owner, 24 Dec 2026: "clearly mention that user should have business whatsapp". Said BEFORE they pay: Meta can refuse a
// number that has only just moved to the Business app (RB, Aug 2026), so a clinic must not find out afterwards.
const NEED = {
  title: 'Before you start',
  lead: 'Your clinic number needs to be on the free WhatsApp Business app.',
  text: 'On normal WhatsApp? Back up your chats, then install WhatsApp Business on the same phone with the same number. Your chats move over. Use it for about a week before you connect it to Aumy, because WhatsApp can refuse a number that has just switched. You can set up everything else in the meantime.',
};

const APP = {
  title: 'Then take your clinic with you',
  text: 'Aumy works in your browser and in the app. Sign in with the same mobile number.',
  iosSoon: 'iPhone app: back on the App Store shortly. Until then, use Aumy in your browser.',
};

const FIT = {
  title: 'Is Basic right for you?',
  text: 'Basic is for one dental clinic with up to 3 doctors. Bigger clinic, or more than one branch?',
  link: 'Book a call with Jayesh',
};

const FINAL = { title: 'Small clinic. Big-clinic care.' };

const SEO = {
  title: 'Aumy Basic: for one and two chair dental clinics | AUM AI',
  description: 'Aumy is now for one-chair dental clinics too. Every WhatsApp and call answered, reminders sent, every enquiry followed up.',
};

module.exports = {
  SIGNUP_OPEN, APP_STORE_LIVE, SHOW_PRICE, SIGNUP_URL, HERO, OUTCOMES, STEPS, NEED, APP, FIT, FINAL, SEO,
};
