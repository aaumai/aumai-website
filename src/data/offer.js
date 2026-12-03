/**
 * The Aumy offer, ONE copy of the words (owner, Jayesh, 3 Dec 2026, built on the Grand Slam Offer framework).
 * The home hero, the home "The offer" section, the closing band, /services and scripts/prerender.js all read it.
 * BM's booking page (Aumy-BM-Web sales-call-page.tsx OFFER) and BM's sales AI (BM mig 628) carry the same words: change
 * one, change all three the same day (rule M02).
 *
 * Rules for these words:
 *   - headline and sub-line are the owner's exact words;
 *   - no price, plan or figure anywhere (owner 2026-11-03): the price is given only on the call with Jayesh
 *     (no call length anywhere, owner 3 Dec 2026);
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
const OFFER = {
  headline: 'Automate your clinic operations.',
  sub: 'Every call and WhatsApp answered 24/7. Every appointment reminded and confirmed. Every follow-up sent. Your team just approves.',
  getTitle: 'What you get',
  get: [
    'An AI receptionist on WhatsApp and calls, 24/7, that books, moves and cancels in your clinic’s calendar.',
    'Reminders and confirmations for every appointment.',
    'Follow-ups: advised treatment, recalls, missed visits and patients who stopped coming.',
    'Setup done for you: your WhatsApp, your message templates, your data moved over, your front desk trained.',
  ],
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
  price: 'Your price is given on a call with Jayesh.',
};

/**
 * The outcome block (owner, 3 Dec 2026: "I dont want our feature list to be on the website, for that they call us. We
 * keep it simple and provide clarity from now onwards, not confuse them." and "it should be nowhere on our website, also
 * our competitors get what exactly our product does and they can also copy it"). These two lines replace every feature
 * list, module list and how-it-works walkthrough on the site: say the outcome, show the proof, offer the call.
 */
const OUTCOME = {
  line: 'Every patient followed up, every appointment confirmed, every call answered, even at night.',
  sub: 'You approve what goes out. Your team stops chasing.',
};

module.exports = { OFFER, OUTCOME };
