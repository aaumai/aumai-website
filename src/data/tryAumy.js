/**
 * "Talk to our AI receptionist": the bar at the top of every page with the site's header (owner, 31 Dec 2026: "ask dentists to
 * talk or whatsapp our ai receptionist", "right at the top where it will be hard to not see", "just one tap and try it").
 * Our demo clinic, Lumière Dental (made-up patients): its WhatsApp, and the number its voice agent answers, which is a
 * different one. WhatsApp opens with a patient's message typed: a message that reads as a business enquiry is left for
 * the desk there and gets no answer. The film pages carry the same two links (aumy-bm-web src/lib/funnel-proof-words.ts
 * TRY_AUMY): change one, change both. `module.exports` on purpose: scripts/prerender.js is plain Node.
 */
const TRY = {
  title: 'Talk to our AI receptionist',
  line: 'Call or WhatsApp as a patient. It answers as our demo clinic, Lumière Dental.',
  short: 'Try it as a patient',
  whatsapp: { label: 'WhatsApp', number: '90223 12554', href: `https://wa.me/919022312554?text=${encodeURIComponent('Hi, I have a toothache. Can I get an appointment?')}` },
  call: { label: 'Call', number: '022 6423 0581', href: 'tel:+912264230581' },
};

module.exports = { TRY };
