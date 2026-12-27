/**
 * The opt-in before the film on /basic (owner, 27 Dec 2026: "Can we have a opt in before the aumys basic vsl so that we
 * know who is opting in and then send them to vsl to watch", "also tells us who watched the vsl"). His words, approved the
 * same day; do not change them without him. It stands before the FILM only: every download button on the page stays open to
 * everybody, without it. Read by src/components/BasicFilmOptin.js. The two error lines are the ones the other opt-in
 * (aumai.co.in/call/start) already uses.
 *
 * `module.exports` on purpose: scripts/prerender.js draws the page in plain Node.
 */
const OPTIN = {
  title: (minutes) => `See how Aumy runs a small clinic. ${minutes}-minute film.`,
  name: 'Your name',
  whatsapp: 'WhatsApp number',
  button: 'Watch the film',
  /** Under the button; "Privacy" is the link. */
  note: 'We will send you the film and may message you about Aumy Basic on WhatsApp. Reply STOP any time.',
  privacy: 'Privacy',
  badName: 'Please type your name.',
  badLetters: 'Please type your name using letters only.',
  junkName: 'Please type your real name.',
  badNumber: 'Please type your 10-digit WhatsApp number, for example 98220 41377.',
};

module.exports = { OPTIN };
