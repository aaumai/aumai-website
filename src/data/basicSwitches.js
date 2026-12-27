/**
 * The two switches of the Aumy Basic offer (owner, 27 Dec 2026). One line each to turn on, one line to go back. Read by
 * src/data/basicStart.js (/basic, /refund) and src/data/pricing.js (/pricing, its JSON-LD, llms.txt).
 *
 * BASIC_FREE_MONTH: "lets make aumy basic free for 1 month for everyone". The first month is free, autopay is approved with
 *   ₹1 at sign-up, then ₹5,000 a month + GST for life; it replaces the 30-day refund for clinics that sign up from now on.
 *   /basic follows Aumy's own answer (src/components/BasicOffer.js) and uses this line until it is read or when it cannot
 *   be; every other page goes by this line alone. False = the offer as it was before.
 * BASIC_MORE_FOLLOW_UPS: Basic also follows up advised, planned and declined treatment, and check-ups and unfinished
 *   treatment. Set it true only when that is live in the app: until then no page says Basic has them.
 *
 * `module.exports` on purpose: the prerender scripts are plain Node. In the files that read this, no `...` spread: the
 * build turns it into an import, and a file with both import and module.exports exports nothing ("CALL is not exported").
 */
const BASIC_FREE_MONTH = true;
const BASIC_MORE_FOLLOW_UPS = false;

module.exports = { BASIC_FREE_MONTH, BASIC_MORE_FOLLOW_UPS };
