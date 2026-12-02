/**
 * The call-booking switches from Aumy Business Manager (owner, 1 Dec 2026: "make 999 as a on off setting ... when on we
 * charge 999 one version of video with 999 gets rendered on the website ... when off then other video"; and "Clinic
 * website required"). BM Settings → Call booking page holds both; BM serves them, nothing personal, at
 *   GET https://bm.aumyai.com/api/v1/public/vsl/config → { success: true, data: { deposit_required, website_required } }
 * (CORS for aumai.co.in and www, Cache-Control public max-age=60, no cookies).
 *
 *   deposit_required  true  → the home hero VSL (one film since 2 Dec 2026) shows a ₹999 note under the player (VSL_FILM)
 *                     false → the same film, no note (VSL_FILM_NOFEE)
 *   website_required  true  → the clinic website box on /apply is required; false → optional
 *
 * Read twice, the same way:
 *   - at BUILD time by scripts/prerender.js, which renders the matching VSL links and writes the answer into every page
 *     as <meta name="aumy-booking-config" content="{json}">, outside #root;
 *   - at RUN time by src/utils/bookingConfig.js: the page starts from that meta (so React's first render matches the
 *     prerendered choice, no swap), then asks BM once per page load. A failed or odd answer keeps what the build shipped.
 *
 * DEFAULTS is what a failed build-time fetch (or a page without the meta, e.g. `npm start`) uses: no ₹999 (owner, 1 Dec
 * 2026: the fee is off) and the website required (BM's own default).
 *
 * `module.exports` on purpose: prerender.js is plain Node and require()s it.
 */

const BOOKING_CONFIG_URL = 'https://bm.aumyai.com/api/v1/public/vsl/config';
const BOOKING_CONFIG_META = 'aumy-booking-config';
const DEFAULTS = Object.freeze({ deposit_required: false, website_required: true });

/** BM's answer (the whole envelope, or just its data) → { deposit_required, website_required }, or null if it is not that shape. */
function parseBookingConfig(body) {
  const d = body && typeof body === 'object' && body.data && typeof body.data === 'object' ? body.data : body;
  if (!d || typeof d !== 'object') return null;
  if (body && body.success === false) return null;
  if (typeof d.deposit_required !== 'boolean' || typeof d.website_required !== 'boolean') return null;
  return { deposit_required: d.deposit_required, website_required: d.website_required };
}

module.exports = { BOOKING_CONFIG_URL, BOOKING_CONFIG_META, DEFAULTS, parseBookingConfig };
module.exports.default = module.exports;
