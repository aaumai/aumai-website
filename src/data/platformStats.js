/**
 * The home page counters (owner, 22 Dec 2026): what Aumy has done for clinics, all time, growing every day.
 *
 * The numbers come from Aumy's API, which adds up one row per day of measured work (aum-ehr-api mig 1548,
 * platform_daily_stats, computed at 02:00 IST every night):
 *   GET https://aumy.aumai.co.in/api/v1/public/platform-stats
 *     → { success: true, data: { totals: { calls_answered, …nine counts }, since: 'YYYY-MM-DD', as_of: 'YYYY-MM-DD' } }
 * (CORS for aumai.co.in and www, cached 10 minutes, nothing per clinic.)
 *
 * Read twice, the same way:
 *   - at BUILD time by scripts/prerender.js, which writes the numbers into the crawler HTML and into every page as
 *     <meta name="aumy-platform-stats" content="{json}">, outside #root;
 *   - at RUN time by src/components/PlatformCounters.js: the page starts from that meta (or FALLBACK below), then asks
 *     the API once. A failed or odd answer keeps the numbers it already has: never zeros.
 *
 * Rules for these numbers:
 *   - measured, never rounded up or padded; the definitions are in the API migration's comments;
 *   - never a count of clinics (owner rule), no feature list (owner, 3 Dec 2026).
 *
 * ALL IN ONE (owner, 23 Dec 2026: "chips for total appointments in Aumy and health documentation, invoices so people know
 * it's all in one, also ads running"): four more counts of the clinic's own work in Aumy (aum-ehr-api mig 1550), each
 * counted only from the day the clinic started with Aumy, never the history brought over from its old system. The API
 * sends them from its next release on; until then (and if an answer has them lower than measured here, e.g. before the
 * API's backfill runs) the page shows the FALLBACK figure, which is itself a measured total. Never higher than measured.
 *
 * FALLBACK = the measured all-time totals to 21 Dec 2026 (read-only dry run of the backfill on prod, 22 Dec 2026, after review round 1).
 * Refresh it now and then from the API so a failed read shows something recent.
 *
 * `module.exports` on purpose: prerender.js is plain Node and require()s it.
 */

const PLATFORM_STATS_URL = 'https://aumy.aumai.co.in/api/v1/public/platform-stats';
const PLATFORM_STATS_META = 'aumy-platform-stats';

/** The four big counters, then the strip. Labels are the owner's words (22 Dec 2026). */
const BIG = [
  { key: 'calls_answered', label: 'Calls answered' },
  { key: 'messages_answered', label: 'Messages answered' },
  { key: 'appointments_booked_by_ai', label: 'Appointments booked by Aumy' },
  { key: 'reminders_sent', label: 'Reminders sent' },
];
const STRIP = [
  { key: 'appointments_rescheduled', label: 'Appointments moved' },
  { key: 'appointments_cancelled', label: 'Cancellations handled' },
  { key: 'recalls_sent', label: 'Recalls sent' },
  { key: 'other_followups_sent', label: 'Follow-ups sent' },
  { key: 'old_patients_messaged', label: 'Old patients reached' },
];
/** The "all in one" chips (owner 23 Dec 2026), after the strip. Optional in the API's answer (see ALL IN ONE above). */
const ALL_IN_ONE_TITLE = 'All in one place';
const ALL_IN_ONE = [
  { key: 'appointments_managed', label: 'Appointments managed' },
  { key: 'visits_documented', label: 'Patient visits documented' },
  { key: 'invoices_raised', label: 'Invoices raised' },
  { key: 'ad_leads', label: 'Leads from ads' },
];
const KEYS = [...BIG, ...STRIP].map((m) => m.key);
const EXTRA_KEYS = ALL_IN_ONE.map((m) => m.key);

const FALLBACK = Object.freeze({
  totals: Object.freeze({
    calls_answered: 1636,
    messages_answered: 14144,
    appointments_booked_by_ai: 575,
    reminders_sent: 12889,
    appointments_rescheduled: 288,
    appointments_cancelled: 260,
    recalls_sent: 3648,
    other_followups_sent: 3386,
    old_patients_messaged: 1659,
    // The four "all in one" counts: read-only measurement on prod, 23 Dec 2026, to 22 Dec (mig 1550's definitions).
    appointments_managed: 10454,
    visits_documented: 7488,
    invoices_raised: 2140,
    ad_leads: 991,
  }),
  since: '2026-06-16',
  as_of: '2026-12-21',
});

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The API's answer (the envelope or just its data) → { totals, since, as_of }, or null if any part is not that shape. */
function parsePlatformStats(body) {
  if (!body || typeof body !== 'object' || body.success === false) return null;
  const d = body.data && typeof body.data === 'object' ? body.data : body;
  const t = d && d.totals;
  if (!t || typeof t !== 'object') return null;
  const totals = {};
  for (const k of KEYS) {
    const n = t[k];
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) return null;
    totals[k] = n;
  }
  // An empty table (all zeros) is not shown: the page keeps what it has.
  if (KEYS.every((k) => totals[k] === 0)) return null;
  // The "all in one" four: the API's figure when it has one at least as high as the measured FALLBACK, else the FALLBACK.
  for (const k of EXTRA_KEYS) {
    const n = t[k];
    const ok = typeof n === 'number' && Number.isInteger(n) && n >= 0;
    totals[k] = ok ? Math.max(n, FALLBACK.totals[k]) : FALLBACK.totals[k];
  }
  const since = typeof d.since === 'string' && DAY.test(d.since) ? d.since : null;
  const asOf = typeof d.as_of === 'string' && DAY.test(d.as_of) ? d.as_of : null;
  return { totals, since, as_of: asOf };
}

/** 123456 → "1,23,456" (Indian grouping). */
function formatIndian(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.max(0, Math.round(n)));
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** '2026-06-16' → "June 2026". */
function monthYear(day) {
  if (typeof day !== 'string' || !DAY.test(day)) return null;
  const [y, m] = day.split('-').map(Number);
  return MONTHS[m - 1] ? `${MONTHS[m - 1]} ${y}` : null;
}

/** The small line under the counters: "Updated daily · since June 2026". */
function updatedLine(stats) {
  const since = monthYear(stats && stats.since) || monthYear(FALLBACK.since);
  return `Updated daily · since ${since}`;
}

const TITLE = 'What Aumy has done for clinics so far';

/**
 * HOURS HERO (owner, 23 Dec 2026: "a big card for the time saved as a hero of all cards"): the first and biggest card.
 * A fixed, measured figure (not from the API): the Delhi clinic (never named next to it), 1–30 Nov 2026, EHR prod
 * read-only: 14,792 automated messages delivered x 30 s + 5,502 AI chat replies x 1 min + 450 calls answered (336 call
 * minutes) + ~187 bookings x 3 min = ~230 hours. Owner picker 23 Dec: "200+" (rounded DOWN). Stock (inventory) is NOT in
 * it until a clinic runs stock in Aumy. Working note: AUM AI EHR Project/growth/aumy-ads/hours-saved-measured-2026-12-23.md.
 * Same figure as the slideshow ads' "Save 200+ hours a month". Re-measure before changing it; never round up.
 */
const HOURS_HERO = Object.freeze({
  number: '200+',
  unit: 'hours a month',
  line: 'of desk work done by Aumy at one Delhi dental clinic.',
  note: 'Measured, November 2026.',
});

module.exports = {
  PLATFORM_STATS_URL, PLATFORM_STATS_META, BIG, STRIP, KEYS, HOURS_HERO, ALL_IN_ONE, ALL_IN_ONE_TITLE, EXTRA_KEYS, FALLBACK, TITLE,
  parsePlatformStats, formatIndian, monthYear, updatedLine,
};
module.exports.default = module.exports;
