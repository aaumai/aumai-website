/**
 * Home: one short explainer video per module (owner 2026-10-12: "use these video explainers for each module
 * on our home page"). ONE copy of the words: the React section (src/components/HomeExplainers.js) and the
 * crawler HTML + VideoObject JSON-LD (scripts/prerender.js) both read this file. Edit here, never there.
 *
 * Videos are made in the EHR repo: marketing/explainers-90s (HTML scenes + ElevenLabs narration -> MP4),
 * then copied to public/videos/explainers/. Posters are a frame from each video.
 */

// 22 Nov 2026 (owner): the Aumy Convert explainer left this list (Convert is no longer sold by name).

const TITLE = 'See each part of Aumy in under two minutes';
const SUB = 'A real clinic day, before and after Aumy. Sound on.';

// The whole-Aumy film plays in the home hero (owner 2026-10-12: the Aumy loop is retired, this film replaces it).
// Home hero (owner 2026-10-20: "make this hero in our marketing website"): the whole Sterling team on Aumy,
// upright (9:16). Was the whole-Aumy explainer (aumy-explainer.mp4), which still serves the BM day-3 nurture history.
const HERO_VIDEO = {
  moduleId: 'dental-patient-follow-up',
  name: 'The Sterling Dental Clinic',
  // Page anchor for this film; Dr Priyanka's hero Google review links "Watch her team's video" to it (googleReviews.js videoId).
  anchorId: 'sterling-video',
  line: '26 years in Delhi. Dr Priyanka on what changed with Aumy.',
  src: '/videos/testimonials/sterling-dr-priyanka-hero.mp4', // Dr Priyanka alone since 2026-11-29 (owner); the team film was sterling-testimonial.mp4
  poster: '/videos/testimonials/sterling-dr-priyanka-hero.jpg',
  duration: 'PT1M0S',
  vertical: true,
  description: 'Dr Priyanka, founder of The Sterling Dental Clinic, Delhi (26 years), on what changed with Aumy: patients who used to slip away now get followed up, reminders and confirmations go out on time, and nothing goes to a patient without her team seeing it first.',
};

// The full Aumy demo film (owner 2026-10-20), on YouTube; shown on the home page under the hero and leads /demos.
// The full product walkthrough since 2026-11-05 (owner: "full comprehensive demo"); the 9-minute film stays on /demos.
const FULL_DEMO = {
  youtubeId: 'ILwh4-h5YAM',
  tag: 'Full demo · 58 min',
  title: 'Aumy full demo: how an established dental clinic stops losing patients',
  blurb: 'The whole product, the way a dental clinic uses it every day: every enquiry answered on WhatsApp and followed up until the patient books, reminders that cut no-shows, missed visits and unfinished treatment brought back, the front desk’s day on one screen, notes, plans, bills and records shared in one tap, and simple reports.',
};

const VIDEOS = [
  {
    moduleId: 'ai-voice-receptionist-for-dentists',
    name: 'Voice AI receptionist',
    line: 'Every call answered — even when your desk is busy.',
    src: '/videos/explainers/aumy-voice-explainer.mp4',
    poster: '/videos/explainers/aumy-voice-explainer.jpg',
    duration: 'PT1M30S',
    description: 'How Aumy’s Voice AI receptionist for dental clinics answers the calls your desk cannot pick up, books by your doctors\' free slots and rings your staff for anything urgent.',
  },
  {
    moduleId: 'whatsapp-ai-receptionist-for-dentists',
    name: 'WhatsApp AI receptionist',
    line: 'Every WhatsApp answered in seconds, day and night.',
    src: '/videos/explainers/aumy-chat-explainer.mp4',
    poster: '/videos/explainers/aumy-chat-explainer.jpg',
    duration: 'PT1M34S',
    description: 'How Aumy’s WhatsApp AI receptionist for dental clinics replies in seconds on your own number, understands voice notes and photos, and books real free slots.',
  },
  {
    moduleId: 'dental-patient-follow-up',
    name: 'Clinic OS + Automated Patient Journey',
    line: 'Stop your clinic leaking revenue.',
    src: '/videos/explainers/aumy-journey-explainer.mp4',
    poster: '/videos/explainers/aumy-journey-explainer.jpg',
    duration: 'PT2M4S',
    description: 'How Aumy’s Clinic OS + Automated Patient Journey answers and nurtures new enquiries, reads every patient reply, rebooks missed visits and follows up advised and planned treatments, recalls, cleanings and patients who have not visited in a long time.',
  }
];

const UPLOAD_DATE = '2026-10-12';

module.exports = { FULL_DEMO, TITLE, SUB, HERO_VIDEO, VIDEOS, UPLOAD_DATE };
module.exports.default = module.exports;
