/**
 * /basic: the page the "Aumy is now for one-chair clinics too" ads open (owner, 24 Dec 2026: "land them to a page where
 * they can download the aumy app on android and playstore", then the same evening: clinic details, registration event,
 * Razorpay, purchase event). One job on the page: start Aumy Basic.
 *
 * No form on the page since 26 Dec 2026 (owner, about 23:50: "our aumy basic funnel is too confusing and too many steps
 * nobody will every reach sign up can we remove the form and directly route them to download aumy on playstore or appstore
 * and let them download and complete the set up from there so they can download and start", then "Remove the form and we
 * will optimise on the purchase or sign up"). The main button acts at once: an Android phone opens Google Play, an iPhone
 * the App Store, a computer the sign-up in its browser (src/lib/basicStartRoute.js).
 *
 * ONE copy of the words, read by src/pages/BasicStart.js and scripts/prerender.js. Rules: outcomes only, no product
 * screens, no clinic count, no price in the ad. The plan's price is NOT written here: the page links to /pricing#basic
 * (src/data/pricing.js is the only place a price lives) unless SHOW_PRICE is switched on, which is the owner's decision.
 *
 * `module.exports` on purpose: the prerender script is plain Node.
 */
const { BASIC_FREE_MONTH, BASIC_FREE_MONTH_IN_BUILD, BASIC_FREE_MONTH_SIGN_UP_BY, BASIC_MORE_FOLLOW_UPS } = require('./basicSwitches');

// Basic sign-up opens on the owner's word, after his own test payment. While false the button goes to the short form on
// this page that takes a place (PLACE), so an early visitor never meets a closed door. That is the only time the form shows.
const SIGNUP_OPEN = true;
// Where the main button sends a phone. These two replace the one APP_SIGNUP_OPEN switch (26 Dec 2026): the stores no
// longer hold the same version. A computer always signs up in its browser.
// Google Play showed 1.0.9 (updated 26 Dec 2026), which signs up on first open. False = Android signs up in the browser; only if Play ever holds a version that cannot sign up.
const ANDROID_APP_SIGNUP_OPEN = true;
// iPhones go to the App Store on the owner's word (26 Dec 2026: "Send both to their stores for ios users ill handle the set up by connecting with them"). False = iPhones sign up in the browser; set it if https://apps.apple.com/in/app/aumy/id6780580041 stops opening (Apple membership is due about 24 Dec 2027).
const IOS_APP_SIGNUP_OPEN = true;
// True = the App Store holds a version whose fresh install opens the old welcome screen until the app is closed and
// opened once; the page then says so under the iPhone button. The App Store shows 1.0.9 since 27 Dec 2026 (released
// 00:51 IST), which signs up on first open, so the note is off. Set true only if the store ever holds such a version again.
const IOS_NEEDS_REOPEN = false;
// Both stores hold a version that signs up on first open. Only then does the Basic card on /pricing offer the download
// itself (src/data/pricing.js); until then it opens this page, which knows the phone.
const BOTH_STORES_OPEN = ANDROID_APP_SIGNUP_OPEN && IOS_APP_SIGNUP_OPEN && !IOS_NEEDS_REOPEN;
// Owner decides: false = "See the price" link, true = the price line under the button, taken from pricing.js.
const SHOW_PRICE = true; // owner, 24 Dec 2026: "clearly mention in our offer" the price

const SIGNUP_URL = 'https://aumy.aumai.co.in/signup?plan=basic';

const HERO = {
  eyebrow: 'By popular demand',
  title: 'Aumy is now for one-chair clinics too.',
  // Owner, 24 Dec 2026: people should "always feel its very easy and they are just few clicks away from running their
  // entire clinic on AI". No warnings and no conditions on this page.
  sub: 'You are a few clicks away from running your whole clinic on AI. Even if it is just you and one assistant.',
  cta: 'Start with Aumy Basic',
  ctaClosed: 'Take my place',
  price: 'See what Basic costs',
};

// The main button and the lines under it, by where it leads (src/lib/basicStartRoute.js): play = Google Play,
// appstore = the App Store, web = the sign-up in this browser. The page first shows `web`, which works on anything, and
// changes to the phone's own store as soon as its code has run.
const APP_LINE = 'Download, sign up and set up your clinic in the app.';
const START = {
  play: { cta: 'Download Aumy on Google Play', line: APP_LINE },
  appstore: { cta: 'Download Aumy on the App Store', line: APP_LINE },
  web: { cta: HERO.cta, line: 'Sign up here, then download the app on Android or iPhone.' },
  // The other way in, on a phone: one quiet link under the button.
  browser: 'Sign up in your browser instead',
  // iPhone only, while IOS_NEEDS_REOPEN is true.
  iosReopen: 'On iPhone: after installing, close the app and open it once more to see Sign up.',
  // On every device: this is how the owner helps a clinic set up (26 Dec 2026: "ill handle the set up by connecting with
  // them"). Opens our WhatsApp (the number is in src/config/contact.js).
  help: 'Need help setting up? Message us on WhatsApp',
};

// The one call of a Basic clinic. Owner, 2 Jan 2027: "make sure that customers are aware that we need to get on a 15 minutes call
// to connect their whatsapp to our platform for ai receptionist". `line` says so under the first button and in the Basic card on
// /pricing, and is a step of its own (STEPS). `text` is the quiet link to the same calendar, also on /app (owner, 30 Dec 2026: "if
// they are stuck anywhere they can book a free setup call with Aumy team"); it names no length, so the page speaks of one call
// and one length. The filled button stays the sign-up. Help with the set-up only: moving old data and training the staff are paid
// (SETUP in src/data/pricing.js, NEEDS below). The sales AI gives the same link (aumy-bm-api, basic-offer.logic.ts).
const SETUP_CALL = {
  line: 'One short call: we connect your WhatsApp to the AI receptionist together, in 15 minutes. Free.',
  text: 'Stuck anywhere? Book a free call with the Aumy team.',
  url: 'https://calendar.app.google/tecaeebTBEWSoJnV7',
};

// Owner, 30 Dec 2026: "I want the price or basic to be 7k + gst for all the new clients going forward", and no "for life" for
// them. ₹6,740 since 2 Jan 2027 (owner: a price that "looks like it was properly calculated"). Before both ₹5,000 for life: for the first 25 clinics (24 Dec 2026), then for every clinic (27 Dec 2026); a clinic that
// already uses Basic keeps it. `first` is the price of a new clinic, on /basic and /pricing. It is the same whatever Aumy
// answers (src/components/BasicOffer.js), so the website goes live FIRST and the sign-up's price right after it: in the
// minutes between the two nobody pays more than this page says.
// `over` stands under the film, which still speaks of the first 25 clinics (owner, the same day: "Let that be we will say 1st 25
// are done"). Only 17 of the 25 places were used, so nothing here ever says that they are full or taken.
const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
/** To the paisa, as Aumy charges it: 6740 -> "₹7,953.20", 7000 -> "₹8,260". */
const withGst = (n) => {
  const paise = Math.round(n * 118);
  return `₹${(paise / 100).toLocaleString('en-IN', { minimumFractionDigits: paise % 100 ? 2 : 0 })}`;
};
const BASIC_PRICE = 6740;
const OFFER = {
  first: BASIC_PRICE,
  // The page states the price plainly and shows no running count (owner, 26 Dec 2026).
  title: `${rupees(BASIC_PRICE)} a month + GST.`,
  // On /basic only, under the price (owner, 2 Jan 2027).
  day: `About ${rupees(Math.round(BASIC_PRICE / 30))} a day + GST`,
  over: `The ₹5,000 offer for the first 25 clinics is over. Aumy Basic is now ${rupees(BASIC_PRICE)} a month + GST.`,
  demand: 'Nearly 200 small clinics asked us for Aumy in the last three months.',
  gst: `${withGst(BASIC_PRICE)} a month with 18% GST, for one clinic.`,
};

// The first month free (owner, 27 Dec 2026; basicSwitches.js). The first sentences are the ones he says in the film. `n` = the
// offer as Aumy sends it (free_month in GET /public/basic-offer; sign_up_by = the last day to sign up, absent = none;
// nothing_to_pay = it begins with the sign-up, with no autopay and no ₹1: owner, 28 Dec 2026; absent = the ₹1 way). The
// rules (when it starts, how to stop, a payment that fails) say the same as the terms a clinic agrees to (aum-ehr-web,
// terms-basic-online) and the payment page: change them together.
//
// UNREAD: what a page says before Aumy has answered, which is also what the build writes: no free month until
// BASIC_FREE_MONTH_IN_BUILD. `year`: its date has the year, so the words are true whenever they are read.
const UNREAD = {
  free: BASIC_FREE_MONTH && BASIC_FREE_MONTH_IN_BUILD ? { days: 30, start_within_days: 7, approval_minor: 100, nothing_to_pay: true, sign_up_by: BASIC_FREE_MONTH_SIGN_UP_BY, year: true } : null,
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** '2027-01-31' → "31 January", with the year when asked. */
const dayWords = (iso, year) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]}${year ? ` ${y}` : ''}`; };
const freeWords = (n) => {
  const today = rupees(n.approval_minor / 100);
  const none = n.nothing_to_pay === true;
  const month = withGst(OFFER.first);
  const day = n.sign_up_by ? dayWords(n.sign_up_by, n.year) : null;
  // Whole sentences, the same on /basic, /pricing and /refund.
  const rules = {
    approve: none ? 'You pay nothing when you sign up.' : `When you sign up, you approve autopay with your UPI app and pay just ${today}.`,
    month: `Your free month is ${n.days} days. It starts when Aumy is switched on for your clinic, or ${n.start_within_days} days after you ${none ? 'sign up' : 'approve autopay'} if it is not on by then.`,
    then: none
      ? `After your free month, Aumy Basic is ${month} a month: ${rupees(OFFER.first)} + 18% GST. Nothing is taken by itself: to keep Aumy, you pay for your first month in Plan & billing and approve UPI autopay there.`
      : `After your free month, autopay takes ${month} a month: ${rupees(OFFER.first)} + 18% GST.`,
    stop: 'To stop, cancel on the web, in Plan & billing. There is no notice period and no fee. Cancel before your free month ends and nothing more is taken.',
    fails: 'If a payment fails, we email you and try again on the next days. Aumy stays on for 7 more days. If you pay in that time, nothing changes, your price too. After that Aumy is switched off. When you pay again it comes back, at the price of that day.',
    one: 'Each clinic gets one free month, and the price is for one clinic.',
  };
  return {
    day,
    /** On a line of its own: right before "After that," it would read as "after 31 January". */
    by: day ? `Sign up by ${day}.` : null,
    // The page's headline (owner, 27 Dec 2026: "1st month Free should be at top in big bold letters that is hard for anyone
    // to not notice"): two lines in the ads' own look, above the film. `then` stands right under it, so nobody reads FREE
    // without the price after it.
    big: { month: 'First month', free: 'FREE', then: `Then ${rupees(OFFER.first)} a month + GST.` },
    // Under the button: `price` in gold, then the price after it, then `by`.
    price: 'The first month is free.',
    after: 'After that,',
    // The gold band, with every rule under it.
    title: 'The first month is free.',
    line: 'a month + GST after that',
    rules,
    // In place of "Pay for your first month" (STEPS) and "30 days to decide" (KNOW).
    step: none ? { title: 'Your free month begins', text: 'Nothing to pay today. You pay only if you keep Aumy after your free month.' }
      : { title: 'Approve autopay', text: `With your UPI app, safely through Razorpay. You pay just ${today} today. Your first payment comes only after your free month.` },
    know: { title: 'One full month to decide', text: none ? 'Use Aumy in your clinic for one full month. If it is not for you, you do not pay.' : 'Use Aumy in your clinic for one full month. If it is not for you, stop before the month ends, and you will not be charged.' },
  };
};

// On /refund (src/pages/CancellationRefund.js and scripts/prerender.js), only while Aumy gives the free month: null = the page
// says nothing about Basic, as before. The last rule is for the clinics from before it, who
// paid for the first month at sign-up: the promise of the terms they accepted.
const refundWords = (n) => {
  if (!n) return null;
  const w = freeWords(n);
  return {
    heading: 'Aumy Basic',
    offer: `The first month is free for a clinic that signs up for Aumy Basic itself${w.day ? ` by ${w.day}` : ''}. ${w.rules.approve}`,
    rules: [
      w.rules.month, w.rules.then, w.rules.stop, w.rules.fails, w.rules.one,
      'We do not give back part of a month. A payment taken twice, or after you cancelled, is given back in full.',
      'A clinic that paid for its first month before we made it free keeps our refund promise: if within 30 days of that payment it feels Aumy is not working for it, we refund what it paid.',
    ],
  };
};

// The short form (src/components/BasicPlaceForm.js) no longer stands before the sign-up. The owner's decision of 26 Dec
// 2026 at the top of this file replaces his decision of 25 Dec 2026 ("a small form even on small clinic campaign that they
// can fill and then are redirected to download app on playstore or appstore", "the form will make sure the junk leads dont
// reach app download"). The form is shown only while SIGNUP_OPEN is false, where it saves a place and we write when
// sign-up opens (PLACE). CHAIRS and NEEDS below are its questions, so nobody is asked them while sign-up is open.
// HANDOVER_ON: the form is also handed to Aumy (aum-ehr-api, POST /public/basic-form, migration 1561), which ties a later
// registration with the same mobile to the ad (src/lib/basicFormHandover.js).
const HANDOVER_ON = true;
// STORE_TAPS: the store buttons whose tap is also told to Aumy (aum-ehr-api, POST /public/basic-store-tap, migration 1567),
// with the ad click this browser carries, so that the sign-up in the phone app and the purchase reach Meta with the ad (owner,
// 27 Dec 2026; src/lib/basicStoreTap.js). Each tap on Google Play has an id of its own, on the link and in what Aumy is told:
// the app gets it from Google Play. When the app cannot say, Aumy ties the sign-up to the latest tap from the same network and
// the same kind of phone. Nothing on the page changes, and the tap never waits for it. Aumy has its own switch per
// store (platform_settings.basic_store_tap_tie); a store that is not in this list is never told at all.
// 'appstore' is NOT in it: Apple does not let an app tell who somebody is from their network connection or browser. It goes
// in only on the owner's word. [] = the page says nothing.
const STORE_TAPS = ['play'];
const CHAIRS = {
  label: 'How many dental chairs?',
  missing: 'Please pick the number of chairs.',
  options: [['1', '1 chair'], ['2', '2 chairs'], ['3+', '3 or more'], ['opening_soon', 'Opening soon']],
  // A bigger clinic may start with Basic, and is offered the call (owner, 25 Dec 2026: "bigger will call us").
  bigger: 'With 3 or more chairs, a short call finds the plan that fits your clinic.',
  biggerCta: 'Book a call with Jayesh',
};
// What the clinic needs before it can start (owner, 25 Dec 2026: "should we also ask if they want to move data from old system
// to aumy, would they need staff training, do they need customized messages and follow ups and based on answer we either
// redirect them to book a call or suggest them to start on basic with no set up fee and live in 15 minutes"; one question
// with ticks, his yes the same evening). Data or own messages: our team does that work, so they book a call. Training alone
// is no reason for a call: they go on to the app, with a small link. Nothing ticked = they can start.
const NEEDS = {
  label: 'Do you need any of these to start?',
  options: [
    ['data', 'Move my patient data from my old software'],
    ['training', 'Training for my staff from your team'],
    ['messages', 'My own messages and follow-ups'],
  ],
  none: 'No, I can start right away',
  /** These need our team: the call. */
  call: ['data', 'messages'],
  callTitle: 'Let us set this up with you.',
  callText: {
    data: 'Our team moves your patient data into Aumy for you, for a one-time setup fee.',
    messages: 'Our team writes your own messages and follow-ups with you.',
  },
  callNext: 'Book a call with Jayesh and we plan it together.',
  callCta: 'Book a call with Jayesh',
  // The booking page still sends a 1 or 2 chair clinic to WhatsApp (BM applicationRoute, owner 2 Dec 2026), so until it
  // takes them they are never shown a "Book a call" button that ends in a no: they write to us and we call them.
  SMALL_BOOKS: false,
  waNext: 'WhatsApp us and we will call you to plan it.',
  waCta: 'WhatsApp us on 80071 89868',
  waLink: 'https://wa.me/918007189868?text=' + encodeURIComponent('Hi, I want to start Aumy Basic and need help from your team first. Please call me.'),
  phone: 'Or call us on 80071 89868.',
  /** Under the call: their place is kept. */
  still: 'Your place for Aumy Basic is saved too.',
  training: 'Training videos for your staff are part of Basic.',
  trainingCall: 'Want our team to train them? Book a call',
  trainingWa: 'Want our team to train them? WhatsApp us',
};
// Read by /app (src/pages/GetApp.js). Signing up works in the browser too (owner, 25 Dec 2026: "users can also sign up
// from web right"). The form's own words that stood here went with the form on 26 Dec 2026.
const GO = {
  browser: 'Or sign up in your browser',
};

// The form's words while SIGNUP_OPEN is false. Say plainly that sign-up is about to open: the ads run before it does.
const PLACE = {
  title: 'Take your place',
  intro: 'Sign-up opens very soon. Leave your details and we will WhatsApp you the moment it opens.',
  submit: 'Take my place',
  busy: 'Saving...',
  consent: 'We will only use this to set up Aumy with you, on WhatsApp, phone or email.',
  // Signing up accepts our agreement (owner 2026-12-26: "when they sign up they accept our agreement and terms"). The link is
  // the terms page of the sign-up itself, the same one its payment page links.
  agree: { before: 'By signing up you accept our', link: 'agreement and terms', after: '.', href: 'https://aumy.aumai.co.in/terms/basic' },
  badMobile: 'Please check the WhatsApp number. It should have 10 digits.',
  error: 'That did not go through. Please try again, or WhatsApp us on 80071 89868.',
  doneTitle: 'Your place is saved.',
  done: `Aumy Basic for ${rupees(BASIC_PRICE)} a month + GST. We will WhatsApp you as soon as sign-up opens, so you can start.`,
  service: 'Aumy Basic: place',
};

// The film under the headline (owner, 25 Dec 2026: "same funnel same vsl on basic page"): 11:51, cut from the home film for
// a clinic that starts by itself, with "Rs 5,000 a month for life, first 25 clinics" in big letters three times. That offer is
// over since 30 Dec 2026: this film does not play while VSL_FILE is set, and never without OFFER.over under it.
const FILM_BASE = 'https://d2o0sstcslm0d8.cloudfront.net/vsl';
const FILM = {
  name: 'Aumy Basic: the film',
  play: 'Watch the film',
  minutes: 12,
  poster: `${FILM_BASE}/aumy-vsl-v5-english-poster.jpg`,
  src720: `${FILM_BASE}/aumy-basic-v1-720.mp4`,
  src1080: `${FILM_BASE}/aumy-basic-v1-1080.mp4`,
  note: 'Some of what you see is part of Pro. You can move up any time.',
};
// The new film for this page (owner, 26 Dec 2026: a film that explains "what to do how to set up and start running the
// clinic on AI in 15 minutes", and "below vsl give button of download the app"). Live since 27 Dec 2026 (owner: "start
// editing and once done upload it to basic and replace the current vsl"): 6:30, shot by him that morning, files on
// CloudFront (S3 aumai-marketing-media/vsl/, like every film on the site). It takes the place of the film above, under the
// headline, with the main button directly below it. src720 is the one that switches it on (null = the film above plays
// again); without src1080 a wide screen plays the 720 file; without poster the cover picture above stays; note is the line
// under the film (null = none; the old line about Pro belonged to the old film). In v2 he says "for the first 25 clinics, it
// is Rs 5,000 only a month, plus GST, and that is for life", "if within 30 days ... we refund what you paid" and "moved
// from your old software ... in a day": when the offer or those promises change, the film changes the same day.
// The page's own words change by themselves (src/components/BasicOffer.js); the film cannot. Since 2 Jan 2027 v4 plays: the
// same film without the ₹5,000 offer. `note` is the line under a film that still names an old offer (v3).
// Two films, one line each to change (the file name, and the minutes the form before the film says): <name>-720.mp4, <name>-1080.mp4 and <name>-poster.jpg in FILM_BASE.
//   VSL_FILE        while Aumy gives no free month. v4 shows the price on a card and speaks of the 30-day refund.
//   VSL_FREE_FILE   while Aumy gives one ("your first month is free"): the page changes to it by itself, with its words, and
//                   back when the free month ends. Null = VSL_FILE plays then too, and says something else than the page. It
//                   also says "₹5,000 a month, yours for life", so the free month needs a new film before it comes back.
const VSL_FILE = ['aumy-basic-film-v4', 6]; // 6:18, cut 2 Jan 2027 from v2: no spoken price, ₹6,740 stands on a card. A new price = a new card and a new file.
const VSL_FREE_FILE = ['aumy-basic-film-v3', 7, OFFER.over]; // 6:36, shot 27 Dec 2026: "your first month is free"
const film = ([name, minutes, note = null]) => ({
  minutes,
  src720: `${FILM_BASE}/${name}-720.mp4`,
  src1080: `${FILM_BASE}/${name}-1080.mp4`,
  poster: `${FILM_BASE}/${name}-poster.jpg`,
  note,
});
const VSL = film(VSL_FILE);
const VSL_FREE = VSL_FREE_FILE ? film(VSL_FREE_FILE) : VSL;

// What a clinic gets, right under the first button and above the offer (owner, night of 26 Dec 2026: "First priority is before more
// money is spent on ads, a proper text on vsl page on what they would get with Aumy basics start with a pms system on
// mobile and laptop with appointments prescription billing treatments and ai on whatsappp and call in your language with
// outcomes not features offcourse and download app button"). His words, kept as written: "app", never "software", "PMS" or
// "chatbot". The main button stands again right after the list. This list took the place of the five outcomes that stood
// lower on the page (OUTCOMES, in git history): one list, not two.
const GET = {
  title: 'What you get with Aumy Basic',
  lead: 'One app for your whole clinic, and an AI receptionist that answers for you.',
  items: [
    { title: 'Your whole clinic on your phone and your laptop', text: 'Appointments, patient records, treatments, prescriptions and bills, all in one place. Open it at the chair, at home or on your laptop.' },
    { title: 'Every WhatsApp answered', text: 'A patient writes at 11 at night. Aumy replies, answers their questions and books the appointment in your diary.' },
    { title: "Every call answered, in your patients' language", text: 'When you cannot pick up, Aumy does. It speaks to the patient in their own language: Hindi, English, Tamil, Telugu, Kannada, Malayalam, Marathi and more. And it books the visit.' },
    { title: 'Patients who remember their visit', text: 'A reminder goes out before every appointment. A patient who misses a visit gets a follow-up to book again.' },
    BASIC_MORE_FOLLOW_UPS && { title: 'Treatment you advised, followed up', text: 'A patient was advised a treatment, planned one or said no. Aumy writes to them again by itself. You can switch this off.' },
    BASIC_MORE_FOLLOW_UPS && { title: 'Check-ups and unfinished treatment', text: 'When a check-up is due, or a treatment is not finished, Aumy reminds the patient by itself. You can switch this off.' },
    { title: 'Care after the treatment', text: 'After a treatment, Aumy sends the care instructions and asks how the patient feels.' },
    { title: 'Google reviews asked for and answered', text: 'Aumy asks your patients for a Google review and replies to each one for you.' },
    { title: 'Notes without typing', text: "Speak your visit notes. Aumy writes them into the patient's record." },
    { title: 'Set it up yourself, with help when you want it', text: 'Download the app, sign up and follow the steps on your phone. Stuck? Message us on WhatsApp and we finish it with you.' },
  ].filter(Boolean),
};

// Good to know, between the list and the offer (27 Dec 2026, tracker task 65). The film at the top of this page now says
// these things, so the page says them too, in the film's own sentences (teleprompter lines 39-40, 50-53, 55, 85-89,
// 91-97 in growth/aumy-ads/basic-film-2026-12-27/shoot). Two of them are public promises:
//   - the refund sentence is the one the owner approved for the Basic terms (27 Dec 2026), word for word. Change it
//     here, on the terms page (aum-ehr-web, terms-basic-online) and in the film together, or not at all. `decide`: while the
//     first month is free, freeWords().know stands in its place. With no free month to give, a clinic pays for its first
//     month at sign-up, and the terms it then accepts have this refund (aum-ehr-web, terms-basic-online, paid at sign-up);
//   - "in a day" for old records is said in the film. Whether it is charged is the offer box's line (SETUP.move in
//     src/data/pricing.js), not this one.
// When the film changes, this block changes the same day.
const KNOW = {
  title: 'Good to know before you start',
  items: [
    { title: 'Phone and laptop, for your whole team', text: 'Aumy works on your phone and on your laptop. Your whole team can use it: any number of users, on any number of devices.' },
    { title: 'No yearly commitment', text: 'No contract. You pay month by month, and you can stop whenever you want.' },
    { decide: true, title: '30 days to decide', text: 'If within 30 days of your first payment you feel Aumy is not working for your clinic, tell us and we refund what you paid.' },
    { title: 'Why the price is so low', text: 'Because you set it up yourself, on your phone. For bigger clinics, our team does all of it.' },
    { title: 'Your old records', text: "You do not have to move your old records: you can start with today's patients. If you want them moved from your old software, our team does it for you, in a day." },
    { title: 'Same clinic number', text: 'Your patients do not have to learn a new number. Same clinic number, same WhatsApp number.' },
    { title: 'Not a tech person?', text: 'You do not need to be. There is a short video for every step. If you get stuck, call us on 80071 89868 and we finish it with you.' },
    { title: 'Ready in an hour to a day', text: "After you switch Aumy on, WhatsApp checks your clinic's messages. That takes an hour to a day, and the app tells you the moment everything is ready." },
  ],
};

const STEPS = {
  title: 'A few clicks, and your clinic runs on AI.',
  items: [
    { title: 'Sign up', text: 'A few details about you and your clinic.' },
    // `pay`: while the first month is free, freeWords().step stands in its place.
    { pay: true, title: 'Pay for your first month', text: 'Safely, through Razorpay. You get a GST invoice.' },
    { title: 'Connect your WhatsApp with us', text: SETUP_CALL.line },
    { title: 'Switch Aumy on', text: 'Your messages, reminders and follow-ups are already set up for you. Aumy starts answering.' },
  ],
};

// No "Before you start" box here (owner, 24 Dec 2026: "scary and will drive the users away"; a dentist who had just
// installed WhatsApp Business connected at once). WhatsApp Business is explained inside set-up, at the step that needs it.

// Owner, 24 Dec 2026: "you start with basic and as your clinic grows we move you to pro which unlocks more superpowers",
// "so user should not think anybody as alternative as aumy basic becomes their path to aumy pro". Every line under Pro
// is in the Pro plan (src/data/pricing.js). The change of plan keeps the same account, so nothing is moved.
const GROW = {
  title: 'Start with Basic. Grow into Pro.',
  lead: 'You never have to change apps again.',
  now: { label: 'Today', name: 'Aumy Basic', text: `Every call and WhatsApp answered. Visits confirmed. Missed visits and enquiries followed up.${BASIC_MORE_FOLLOW_UPS ? ' Advised treatment and check-ups followed up.' : ''} Every patient checked on after treatment.` },
  next: {
    label: 'When your clinic grows', name: 'Aumy Pro', intro: 'Unlocks more superpowers:',
    items: BASIC_MORE_FOLLOW_UPS
      ? ['Patients who stopped coming asked to come back', 'A thank-you to every patient who refers someone', 'More chats and call minutes every month']
      : ['Patients called back for their check-ups', 'Advised treatment followed up until they decide', 'Patients who stopped coming asked to come back', 'More chats and call minutes every month'],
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
  text: 'Basic is for one dental clinic, with any number of doctors. More than one clinic, or a very busy one?',
  link: 'Book a call with Jayesh',
};

const FINAL = { title: 'Small clinic. Big-clinic care.' };

const SEO = {
  title: 'Aumy Basic: for one and two chair dental clinics | AUM AI',
  description: 'Aumy is now for one-chair dental clinics too. Every WhatsApp and call answered, reminders sent, every enquiry followed up.',
};

module.exports = {
  SIGNUP_OPEN, ANDROID_APP_SIGNUP_OPEN, IOS_APP_SIGNUP_OPEN, IOS_NEEDS_REOPEN, BOTH_STORES_OPEN, SHOW_PRICE, SIGNUP_URL, HERO, START, SETUP_CALL, FILM, VSL, VSL_FREE, GET, KNOW, OFFER,
  HANDOVER_ON, STORE_TAPS, CHAIRS, NEEDS, GO, PLACE, STEPS, GROW, APP, FIT, FINAL, SEO,
  UNREAD, freeWords, refundWords,
};
