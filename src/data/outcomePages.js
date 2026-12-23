/**
 * Outcome pages (owner, 3 Dec 2026): "I dont want our feature list to be on the website, for that they call us. We keep
 * it simple and provide clarity from now onwards, not confuse them." and "it should be nowhere on our website, also our
 * competitors get what exactly our product does and they can also copy it".
 *
 * Every page that existed only to describe Aumy's features (the module pages, /modules, /ai-receptionist,
 * /whatsapp-automation-for-clinics, /ai-dental-software-india, /nabh-dental-clinic-software, "How it works"
 * (/revenue-generator), /switch and /managed-follow-ups) keeps its URL, its search title and its place in the sitemap,
 * and now says only three things: the outcome (src/data/offer.js OUTCOME), the proof, and the call with Jayesh. The old
 * feature pages are in git history before this commit.
 *
 * ONE copy of the words: src/pages/OutcomePage.js renders them, scripts/prerender.js writes the same words into the
 * crawler HTML, and scripts/seo-files.js lists the pages in sitemap.xml and llms.txt.
 *
 * Rules: no feature, module name, step or screen; no price; no call length ("a call with Jayesh"); never a clinic count.
 *
 * `module.exports` on purpose: the prerender and seo-files scripts are plain Node.
 */

// One description shape for every page: the page's search phrase, then what Aumy is (src/data/offer.js OFFER.sub, the
// canonical line, owner 23 Dec 2026), then the call.
const describe = (phrase) =>
  `${phrase}. Aumy is your clinic software, CRM, marketing engine and AI front desk in one, for dental clinics in India. Your team steps in only when a person is really needed. Book a call with Jayesh.`;

const page = (path, seoTitle, topic, extra) => ({
  path,
  seoTitle,
  // The eyebrow and the h1: the page's search phrase, said plainly.
  topic,
  description: describe(topic),
  // An optional one-line answer to the page's own question (e.g. /switch), outcome only.
  extra: extra || null,
});

const OUTCOME_PAGES = [
  page('/modules', 'AI Dental Clinic Software for Dental Clinics in India | Aumy', 'AI dental clinic software'),
  page('/modules/dental-clinic-management-software', 'AI Dental Practice Management Software · Aumy', 'AI dental practice management software'),
  page('/modules/ai-clinical-notes-for-dentists', 'AI Clinical Notes for Dentists | Aumy', 'AI clinical notes for dentists'),
  page('/modules/dental-patient-follow-up', 'Dental Patient Follow-Up & Recall Software | Aumy', 'Dental patient follow-up and recall software'),
  page('/modules/whatsapp-ai-receptionist-for-dentists', 'WhatsApp AI Receptionist for Dentists | Aumy', 'WhatsApp AI receptionist for dentists'),
  page('/modules/ai-voice-receptionist-for-dentists', 'AI Voice Receptionist for Dentists | Aumy', 'AI voice receptionist for dentists'),
  page('/ai-receptionist', 'AI Receptionist for Dental Clinics in India | Aumy', 'AI receptionist for dental clinics'),
  page('/whatsapp-automation-for-clinics', 'WhatsApp Automation for Dental Clinics in India | Aumy', 'WhatsApp automation for dental clinics'),
  page('/ai-dental-software-india', 'AI Dental Software in India | Aumy', 'AI dental software in India'),
  page('/nabh-dental-clinic-software', 'Dental Clinic Software for NABH Clinics in India | Aumy', 'Dental clinic software for NABH clinics'),
  page('/revenue-generator', 'Aumy for Dental Clinics: The AI Platform That Runs Your Clinic', 'Aumy for dental clinics'),
  page('/switch', 'Switching Dental Software? | Aumy', 'Switching dental software',
    'Keep your current software, or move fully to Aumy. If you move, we move your data over for you.'),
  page('/managed-follow-ups', 'Managed Dental Patient Follow-Ups | AUM AI', 'Managed patient follow-ups'),
];

// Old module addresses (owner 2026-10-08 and later): each still lands on its outcome page (nginx 301s most of them;
// the prerender writes a canonical + meta-refresh stub for the rest).
const OLD_MODULE_SLUGS = {
  'dental-lead-management': 'dental-patient-follow-up',
  'automate-dental-clinic-operations': 'dental-patient-follow-up',
  'aumy-leads': 'dental-patient-follow-up',
  'aumy-convert': 'dental-patient-follow-up',
  'aumy-clinic': 'dental-clinic-management-software',
  'aumy-scribe': 'ai-clinical-notes-for-dentists',
  'aumy-journey': 'dental-patient-follow-up',
  'aumy-chat': 'whatsapp-ai-receptionist-for-dentists',
  'aumy-voice': 'ai-voice-receptionist-for-dentists',
  'aumy-one': 'dental-patient-follow-up',
  'all-in-one-dental-software': 'dental-patient-follow-up',
};

const outcomePageFor = (path) => OUTCOME_PAGES.find((p) => p.path === path) || null;

module.exports = { OUTCOME_PAGES, OLD_MODULE_SLUGS, outcomePageFor };
module.exports.default = module.exports;
