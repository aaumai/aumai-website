import React, { useEffect, useRef, useState } from 'react';
import { setPageSeo } from '../utils/seo';
import {
  PATH, SEO, HERO, FIELDS, OTHER, QUESTIONS, PROBLEM_HINT, DECISION_OPTIONS, CHAIR_OPTIONS, BUDGET, asksBudget, PROBLEM_OPTIONS, TIMELINES, CHECKS,
  SUBMIT, SUBMITTING, ERROR, PRIVACY, PROOF, SCARCITY, THANKS_WHATSAPP, WHATSAPP_URL,
} from '../data/start';
import { metaBrowserIds } from '../lib/metaBrowserIds';
import { adFromUrl, firePixelEvents, newEventBase, qualifies } from '../utils/websiteFormEvents';
import { personalRef, withVslSession } from '../utils/vslWatch';
import { trackFormEvent } from '../components/Analytics';
import VslFilm from '../components/VslFilm';
import ClinicsServed from '../components/ClinicsServed';
import './HomeClinic.css';
import './HomeOneProduct.css';
import './StartPage.css';

/**
 * /start: the website form a Meta ad sends clinic owners to (owner, 5 Dec 2026). Every word lives in src/data/start.js,
 * shared with scripts/prerender.js. No site header or menu: one job on this page (fill the form), then straight to the
 * person's own video + booking page, aumai.co.in/call/<ref>, where BM tracks how much of the video they watch.
 *
 * Mobile first (most visitors come from the Instagram / Facebook in-app browser): one column, 16 px inputs (no zoom on
 * focus), big tap targets, nothing fixed, no blur or animated layers (the iPhone in-app browser bug, 4 Dec 2026).
 * Typed answers are never cleared: an error keeps them, and a failed request can be sent again.
 *
 * VIDEO FIRST (owner, 5 Dec 2026 ~20:15): who it is for, the Aumy sales video (the home page's VslFilm: 720p under
 * 900 px, the same watch beacons to BM and VslWatch25/50/90 through the pixel), then ONE button "Book a call with
 * Jayesh" that opens the short form under it. On "book" the person goes to their own /call/<ref>?watched=1 (the times,
 * no second video), with ?vs= so BM knows they watched here. Form events (form_open, submit_attempt, one
 * validation_error per refused box, submit_failed) go to the site's own analytics, never what anyone typed.
 */

const API = `${process.env.REACT_APP_SITE_API || 'https://site-api.aumai.co.in'}/api/aumai/apply`;
const EMPTY = { name: '', phone: '', email: '', decision_maker: '', chairs: '', budget_ok: '', problems: [], problem_other: '', timeline: '' };
// The page's order: the four questions, then who they are.
const ORDER = ['decision_maker', 'chairs', 'budget_ok', 'timeline', 'problems', 'name', 'phone', 'email'];
const OTHER_VALUE = 'Something else';
const REDIRECT_DELAY_MS = 450; // lets the pixel's Lead leave the page before it goes

/** Indian mobile as typed: 10 digits, or with +91 / 0 in front. */
const phoneOk = (v) => {
  const d = String(v || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  return d.length === 10;
};
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());

function check(form) {
  const e = {};
  if (form.name.trim().length < 2) e.name = CHECKS.name;
  if (!phoneOk(form.phone)) e.phone = CHECKS.phone;
  // Optional (owner, 5 Dec 2026: "WhatsApp number is enough"); checked only when typed.
  if (form.email.trim() && !emailOk(form.email)) e.email = CHECKS.email;
  ['decision_maker', 'chairs', 'timeline'].forEach((k) => { if (!form[k]) e[k] = CHECKS[k]; });
  if (asksBudget(form) && !form.budget_ok) e.budget_ok = BUDGET.check;
  if (!form.problems.length) e.problems = CHECKS.problems;
  return e;
}

/** BM's booking page is served on aumai.co.in since 4 Dec 2026: stay on this site, so the Meta cookies carry over. */
const onOurSite = (url) => (typeof url === 'string' ? url.replace(/^https:\/\/bm\.aumyai\.com\/call(?=\/|$|\?)/, 'https://aumai.co.in/call') : url);

/** The booking link with ?watched=1 (the times first, no second video: BM web #89) and this tab's watch session (?vs=). */
function toTimes(url) {
  let out = onOurSite(url);
  try {
    const u = new URL(out);
    if (/^\/call(\/|$)/.test(u.pathname)) u.searchParams.set('watched', '1');
    out = u.toString();
  } catch (e) { /* the link as it came */ }
  return withVslSession(out);
}

const Choices = ({ name, legend, options, value, onChange, error }) => (
  <fieldset className="ch-choices-field" aria-describedby={error ? `st-${name}-error` : undefined} id={`st-${name}`}>
    <legend>{legend}</legend>
    <div className="ch-choices">
      {options.map((o) => (
        <label key={o.value} className={`ch-choice${value === o.value ? ' is-on' : ''}`}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={onChange} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
    {error && <p id={`st-${name}-error`} className="st-error">{error}</p>}
  </fieldset>
);

/** Tick any number (owner, 5 Dec 2026): checkbox chips, one tap toggles, the whole chip is the tap target. */
const Ticks = ({ name, legend, hint, options, value, onToggle, error, children }) => (
  <fieldset className="ch-choices-field" aria-describedby={error ? `st-${name}-error` : `st-${name}-hint`} id={`st-${name}`}>
    <legend>{legend}</legend>
    <p id={`st-${name}-hint`} className="st-hint st-legend-hint">{hint}</p>
    <div className="ch-choices">
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <label key={o.value} className={`ch-choice st-tick${on ? ' is-on' : ''}`}>
            <input type="checkbox" name={name} value={o.value} checked={on} onChange={() => onToggle(o.value)} />
            <span>{o.label}</span>
          </label>
        );
      })}
    </div>
    {children}
    {error && <p id={`st-${name}-error`} className="st-error">{error}</p>}
  </fieldset>
);

const Box = ({ k, form, errors, onChange, type = 'text', inputMode, autoComplete }) => {
  const f = FIELDS[k];
  const err = errors[k];
  return (
    <div className="ch-field">
      <label htmlFor={`st-${k}`}>{f.label}</label>
      <input
        id={`st-${k}`} name={k} type={type} inputMode={inputMode} autoComplete={autoComplete} value={form[k]} onChange={onChange}
        placeholder={f.placeholder} maxLength={k === 'email' ? 160 : 120} required={k !== 'email'}
        aria-invalid={err ? true : undefined} aria-describedby={err ? `st-${k}-error` : f.hint ? `st-${k}-hint` : undefined}
      />
      {err ? <p id={`st-${k}-error`} className="st-error">{err}</p> : f.hint ? <p id={`st-${k}-hint`} className="st-hint">{f.hint}</p> : null}
    </div>
  );
};

const StartPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    setPageSeo({ title: SEO.title, description: SEO.description, canonical: `https://aumai.co.in${PATH}` });
    // Ad traffic only: never in search results.
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) { robots = document.createElement('meta'); robots.setAttribute('name', 'robots'); document.head.appendChild(robots); }
    robots.setAttribute('content', 'noindex, nofollow');
  }, []);

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [whatsappFirst, setWhatsappFirst] = useState(false);
  // The short form opens under the video when "Book a call with Jayesh" is pressed (owner, 5 Dec 2026 ~20:15).
  const [formOpen, setFormOpen] = useState(false);
  const formRef = useRef(null);
  const thanksRef = useRef(null);
  // One id per entry for its Meta events (browser and server); a retry after a failed request keeps it.
  const eventBase = useRef(null);

  useEffect(() => { if (whatsappFirst && thanksRef.current) thanksRef.current.scrollIntoView({ block: 'center' }); }, [whatsappFirst]);

  // A lead's own link from BM's "Send video" (owner, 6 Dec 2026): aumai.co.in/start?r=<ref>. The plays go on their name, and
  // "Book a call with Jayesh" opens their own booking page (the times, no form: BM already knows them). Read after
  // the first render, so the prerendered page and the browser agree.
  const [mine, setMine] = useState(null);
  useEffect(() => { setMine(personalRef()); }, []);

  const openForm = () => {
    if (mine) { window.location.assign(toTimes(`https://aumai.co.in/call/${mine}`)); return; }
    if (!formOpen) trackFormEvent('form_open');
    setFormOpen(true);
  };
  // Opened: the form's title at the top of the screen, focus on it (the first question is right under it).
  useEffect(() => {
    if (!formOpen || !formRef.current) return;
    formRef.current.scrollIntoView({ block: 'start', behavior: 'smooth' });
    const h = formRef.current.querySelector('.st-form-title');
    if (h && h.focus) h.focus({ preventScroll: true });
  }, [formOpen]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((cur) => (cur[name] ? { ...cur, [name]: undefined } : cur));
    if (name === 'budget_ok') trackFormEvent(`budget_${value}`);
  };
  // 1 or 2 chairs and "No" to the yearly figure: the form stops here (what they typed stays, if they change the answer).
  const stopped = asksBudget(form) && form.budget_ok === 'no';

  const toggleProblem = (v) => {
    setForm((f) => ({ ...f, problems: f.problems.includes(v) ? f.problems.filter((x) => x !== v) : [...f.problems, v] }));
    setErrors((cur) => (cur.problems ? { ...cur, problems: undefined } : cur));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy || stopped) return;
    trackFormEvent('submit_attempt');
    const found = check(form);
    setErrors(found);
    ORDER.forEach((k) => { if (found[k]) trackFormEvent('validation_error', k); });
    const first = ORDER.find((k) => found[k]);
    if (first) {
      setError('');
      const el = document.getElementById(`st-${first}`);
      if (el) { el.scrollIntoView({ block: 'center' }); if (el.focus) el.focus({ preventScroll: true }); }
      return;
    }
    if (!eventBase.current) eventBase.current = newEventBase();
    setBusy(true);
    setError('');
    try {
      const ad = adFromUrl(eventBase.current);
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form: 'website_form', name: form.name.trim(), whatsapp: form.phone, whatsapp_country: 'IN', email: form.email.trim(),
          decision_maker: form.decision_maker, chairs: form.chairs, budget_ok: asksBudget(form) ? form.budget_ok : undefined,
          // Their words for "Something else", only while it is ticked (a box they typed in and then unticked keeps the
          // words on screen, never sent).
          problem_other: form.problems.includes(OTHER_VALUE) && form.problem_other.trim() ? form.problem_other.trim().slice(0, OTHER.max) : undefined,
          // In the options' order, whatever order they were ticked in.
          problems: PROBLEM_OPTIONS.map((o) => o.value).filter((v) => form.problems.includes(v)), timeline: form.timeline, ad, utm: Object.keys(ad.utm).length ? ad.utm : null, meta: metaBrowserIds(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        trackFormEvent('submit_failed', 'server');
        setError(data.error || ERROR);
        setBusy(false);
        return;
      }
      firePixelEvents(eventBase.current, qualifies(form));
      const next = data.next || {};
      if (next.kind === 'book' && typeof next.url === 'string' && /^https:\/\//.test(next.url)) {
        // Straight to the times on their own booking page (the button stays "Opening the times…" until it opens).
        setTimeout(() => { window.location.assign(toTimes(next.url)); }, REDIRECT_DELAY_MS);
        return;
      }
      setWhatsappFirst(true);
      setBusy(false);
    } catch (err) {
      trackFormEvent('submit_failed', 'network');
      setError(ERROR);
      setBusy(false);
    }
  };

  return (
    <div className="ch-home st-page">
      <header className="st-top">
        <img src="/aumy-waves-lockup-light.png" alt="Aumy by AUM AI" className="st-logo" width="132" height="36" />
      </header>
      <main className="ch-container st-main">
        <p className="st-who">{HERO.eyebrow}</p>
        <h1 className="st-title">{HERO.title}</h1>
        <p className="st-hook">{HERO.hook}</p>

        {/* The home page's player and watch tracking; the .op class carries its styles (HomeOneProduct.css). */}
        <div className="op st-film">
          <VslFilm />
        </div>

        {whatsappFirst ? (
          <div className="ch-next-card" ref={thanksRef} role="status">
            <p className="ch-next-title">{THANKS_WHATSAPP.title}</p>
            <p className="ch-fineprint">{THANKS_WHATSAPP.body}</p>
            <a className="ch-btn ch-btn-primary ch-next-btn" href={WHATSAPP_URL}>{THANKS_WHATSAPP.button}</a>
          </div>
        ) : !formOpen ? (
          <div className="st-book">
            <button type="button" className="ch-btn ch-btn-primary st-submit" onClick={openForm} aria-controls="st-form" aria-expanded="false">
              {HERO.book}
            </button>
            <p className="st-scarcity">{SCARCITY}</p>
          </div>
        ) : (
          /* Class ch-audit-form on purpose: BM's website tag counts its submit, as on /apply. */
          <form id="st-form" ref={formRef} className="ch-audit-form st-form" onSubmit={submit} noValidate>
            <h2 className="st-form-title" tabIndex={-1}>{HERO.formTitle}</h2>
            <p className="st-filter">{HERO.filter}</p>
            <Choices name="decision_maker" legend={QUESTIONS.decision_maker} options={DECISION_OPTIONS} value={form.decision_maker} onChange={onChange} error={errors.decision_maker} />
            <Choices name="chairs" legend={QUESTIONS.chairs} options={CHAIR_OPTIONS} value={form.chairs} onChange={onChange} error={errors.chairs} />
            {asksBudget(form) && <Choices name="budget_ok" legend={BUDGET.question} options={BUDGET.options} value={form.budget_ok} onChange={onChange} error={errors.budget_ok} />}
            {stopped ? (
              <div role="status">
                <p className="ch-next-title" style={{ marginBottom: 16 }}>{BUDGET.no}</p>
                <a className="ch-btn ch-btn-primary ch-next-btn" href={WHATSAPP_URL}>{BUDGET.noButton}</a>
              </div>
            ) : (<>
            <Choices name="timeline" legend={QUESTIONS.timeline} options={TIMELINES} value={form.timeline} onChange={onChange} error={errors.timeline} />
            <Ticks name="problems" legend={QUESTIONS.problem} hint={PROBLEM_HINT} options={PROBLEM_OPTIONS} value={form.problems} onToggle={toggleProblem} error={errors.problems}>
              {form.problems.includes(OTHER_VALUE) && (
                <div className="ch-field st-other">
                  <label htmlFor="st-problem_other">{OTHER.label}</label>
                  <input
                    id="st-problem_other" name="problem_other" type="text" value={form.problem_other} onChange={onChange}
                    placeholder={OTHER.placeholder} maxLength={OTHER.max} autoComplete="off"
                  />
                </div>
              )}
            </Ticks>
            <Box k="name" form={form} errors={errors} onChange={onChange} autoComplete="name" />
            <Box k="phone" form={form} errors={errors} onChange={onChange} type="tel" inputMode="tel" autoComplete="tel" />
            <Box k="email" form={form} errors={errors} onChange={onChange} type="email" inputMode="email" autoComplete="email" />
            {error && <div className="ch-form-note ch-form-error" role="alert">{error}</div>}
            <button type="submit" className="ch-btn ch-btn-primary ch-audit-submit st-submit" disabled={busy}>
              {busy ? SUBMITTING : SUBMIT}
            </button>
            <p className="st-next">{HERO.next}</p>
            <p className="ch-fineprint st-privacy">{PRIVACY}</p>
            </>)}
          </form>
        )}

        <p className="st-outcome">{HERO.outcome}</p>
        <p className="st-proof">{PROOF}</p>
      </main>
      {/* The home page's clinic logos (owner, 7 Dec 2026); one list: src/data/clinicsServed.js. */}
      <ClinicsServed />
      <footer className="st-foot">
        <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · © AUM AI
      </footer>
    </div>
  );
};

export default StartPage;
