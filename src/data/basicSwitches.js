/**
 * The switches of the Aumy Basic offer (owner, 27 Dec 2026). Read by src/data/basicStart.js (/basic, /refund) and
 * src/data/pricing.js (/pricing, its JSON-LD, llms.txt).
 *
 * BASIC_FREE_MONTH: "lets make aumy basic free for 1 month for everyone" that signs up by itself. Nothing is approved or paid
 *   at sign-up (owner, 28 Dec 2026: "no autopay set up for trial"), then the monthly price; it replaces the 30-day refund for clinics that sign up from then on.
 *   /basic, /pricing and /refund follow Aumy's own answer (src/components/BasicOffer.js): no free_month in it = no page
 *   offers one. False = the pages as they were before, refund and all, whatever Aumy answers about free_month.
 *   False since 30 Dec 2026: the price is ₹7,000 a month + GST with no first month free (owner), and the free month's film
 *   (VSL_FREE_FILE in basicStart.js) says ₹5,000 for life. Put a new film there before this is true again.
 * BASIC_FREE_MONTH_IN_BUILD: also what is read before Aumy has answered (the built pages, Google, llms.txt) says the first
 *   month is free. False until the free month is on in Aumy (platform_settings.self_serve_free_month): with false nothing here
 *   speaks of it before Aumy does, so the site can go live first. Set it true and build again once it is on.
 *   False again since 29 Dec 2026: the free month is off in Aumy (owner: "remove that so client has to pay 5900 when signing up").
 * BASIC_FREE_MONTH_SIGN_UP_BY: the last day to sign up for it ("Lets start with 31st January and then extend it"), read only
 *   with BASIC_FREE_MONTH_IN_BUILD. There the free month always stands with this date and its year, so nothing is wrong the
 *   day after. The pages themselves show the day Aumy sends (sign_up_by). When it moves in Aumy, move it here too.
 * BASIC_MORE_FOLLOW_UPS: Basic also follows up advised, planned and declined treatment, and check-ups and unfinished
 *   treatment. On since 28 Dec 2026 (owner, about /pricing: "isnt this now not accurate because advised treatments and
 *   recalls are now also in basic"; the film on /basic already says so). The app gets them with aum-ehr-api #928.
 * BASIC_FILM_OPTIN: a short form (name, WhatsApp) stands before the film on /basic. Off since the free month (owner, 27 Dec 2026,
 *   evening: "now there is no requirement to put a optin gate before vsl as aumy is now free and we anyways get all clinic
 *   info when they sign up"). True = the form is back, as it was that afternoon.
 *
 * `module.exports` on purpose: the prerender scripts are plain Node. In the files that read this, no `...` spread: the
 * build turns it into an import, and a file with both import and module.exports exports nothing ("CALL is not exported").
 */
const BASIC_FREE_MONTH = false;
const BASIC_FREE_MONTH_IN_BUILD = false;
const BASIC_FREE_MONTH_SIGN_UP_BY = '2027-01-31';
const BASIC_MORE_FOLLOW_UPS = true;
const BASIC_FILM_OPTIN = false;

module.exports = { BASIC_FREE_MONTH, BASIC_FREE_MONTH_IN_BUILD, BASIC_FREE_MONTH_SIGN_UP_BY, BASIC_MORE_FOLLOW_UPS, BASIC_FILM_OPTIN };
