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
const KEYS = [...BIG, ...STRIP].map((m) => m.key);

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

module.exports = {
  PLATFORM_STATS_URL, PLATFORM_STATS_META, BIG, STRIP, KEYS, FALLBACK, TITLE,
  parsePlatformStats, formatIndian, monthYear, updatedLine,
};
module.exports.default = module.exports;
