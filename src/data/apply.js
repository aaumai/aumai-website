/**
 * Every "Book a call with Jayesh" on the website. /apply forwards to the one booking page and form, aumai.co.in/call
 * (owner, 7 Dec 2026; src/components/ToCall.js). The form's words live in aumy-bm-web src/lib/call-form.ts.
 * `module.exports` on purpose: scripts/*.js are plain Node.
 */
const PATH = '/apply';
const CTA_LABEL = 'Book a call with Jayesh';

module.exports = { PATH, CTA_LABEL };
module.exports.default = module.exports;
