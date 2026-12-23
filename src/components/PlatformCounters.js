import React, { useEffect, useRef, useState } from 'react';
import {
  PLATFORM_STATS_URL, PLATFORM_STATS_META, HOURS_HERO, BIG, STRIP, ALL_IN_ONE, ALL_IN_ONE_TITLE, FALLBACK, TITLE, parsePlatformStats, formatIndian,
  updatedLine,
} from '../data/platformStats';
import './PlatformCounters.css';

/**
 * The home counters (owner, 22 Dec 2026): four big all-time numbers and a strip of five, right under the hero; then the
 * "All in one place" chips (owner, 23 Dec 2026): appointments, visit records, invoices, leads from ads.
 * Words and numbers: src/data/platformStats.js (prerender twin in scripts/prerender.js).
 *
 *   - Starts from the numbers the build saw (<meta name="aumy-platform-stats">), else the measured FALLBACK; then asks the
 *     API once. A failure keeps what is on screen: never zeros, never a blank.
 *   - Each number counts up from 1 the first time the block comes into view. prefers-reduced-motion, or a browser without
 *     IntersectionObserver, shows the final number straight away.
 *   - Indian grouping (1,23,456). Screen readers get the final number, not the moving digits.
 */

const DURATION_MS = 1800;

function fromMeta() {
  try {
    const el = typeof document !== 'undefined' && document.querySelector(`meta[name="${PLATFORM_STATS_META}"]`);
    return (el && parsePlatformStats(JSON.parse(el.getAttribute('content') || ''))) || null;
  } catch (e) {
    return null;
  }
}

function canAnimate() {
  if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') return false;
  try {
    return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) {
    return true;
  }
}

/** One number: shows 1 until `started`, then eases up to the LATEST `value` (read through a ref, so an API answer that
 *  lands mid-count still ends on the new figure). */
function CountUp({ value, started, animate }) {
  const target = useRef(value);
  target.current = value;
  const [shown, setShown] = useState(animate ? Math.min(1, value) : value);
  const done = useRef(!animate);

  // A new value after the count (or with no count at all) shows straight away.
  useEffect(() => {
    if (done.current) setShown(value);
  }, [value]);

  useEffect(() => {
    if (done.current || !started) return undefined;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / DURATION_MS);
      const eased = 1 - Math.pow(1 - p, 3);
      const end = target.current;
      if (p >= 1) {
        done.current = true;
        setShown(end);
        return;
      }
      setShown(Math.max(1, Math.round(1 + (end - 1) * eased)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started]);

  return (
    <>
      <span className="pc-num" aria-hidden="true">{formatIndian(shown)}</span>
      <span className="pc-sr">{formatIndian(value)}</span>
    </>
  );
}

const PlatformCounters = () => {
  const [stats, setStats] = useState(() => fromMeta() || FALLBACK);
  const [animate] = useState(canAnimate);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  // One read of the API per page load; a good answer replaces the numbers, anything else keeps them.
  useEffect(() => {
    let live = true;
    if (typeof window === 'undefined' || !window.fetch) return undefined;
    window.fetch(PLATFORM_STATS_URL, { method: 'GET', mode: 'cors', credentials: 'omit' })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        const s = parsePlatformStats(body);
        if (live && s) setStats(s);
      })
      .catch(() => undefined);
    return () => { live = false; };
  }, []);

  // Start the count the first time a quarter of the block is on screen.
  useEffect(() => {
    if (!animate || !ref.current) return undefined;
    const io = new window.IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setStarted(true);
        io.disconnect();
      }
    }, { threshold: 0.25 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [animate]);

  const t = stats.totals;
  return (
    <section className="pc" id="aumy-so-far" aria-labelledby="pc-title" ref={ref}>
      <div className="ch-container pc-inner">
        <h2 id="pc-title" className="pc-title">{TITLE}</h2>
        {/* The hero card (owner 23 Dec 2026): time saved, above all the other counters. */}
        <div className="pc-hero">
          <p className="pc-hero-num"><span className="pc-hero-big">{HOURS_HERO.number}</span> <span className="pc-hero-unit">{HOURS_HERO.unit}</span></p>
          <p className="pc-hero-line">{HOURS_HERO.line}</p>
          <p className="pc-hero-note">{HOURS_HERO.note}</p>
        </div>
        <ul className="pc-big">
          {BIG.map((m) => (
            <li key={m.key} className="pc-big-item">
              <CountUp value={t[m.key]} started={started} animate={animate} />
              <span className="pc-label">{m.label}</span>
            </li>
          ))}
        </ul>
        <ul className="pc-strip">
          {STRIP.map((m) => (
            <li key={m.key} className="pc-strip-item">
              <CountUp value={t[m.key]} started={started} animate={animate} />
              <span className="pc-label">{m.label}</span>
            </li>
          ))}
        </ul>
        <div className="pc-aio" role="group" aria-labelledby="pc-aio-title">
          <p id="pc-aio-title" className="pc-aio-title">{ALL_IN_ONE_TITLE}</p>
          <ul className="pc-aio-list">
            {ALL_IN_ONE.map((m) => (
              <li key={m.key} className="pc-aio-item">
                <CountUp value={t[m.key]} started={started} animate={animate} />
                <span className="pc-label">{m.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="pc-updated">{updatedLine(stats)}</p>
      </div>
    </section>
  );
};

export default PlatformCounters;
