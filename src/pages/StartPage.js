import React, { useEffect, useRef, useState } from 'react';
import { setPageSeo } from '../utils/seo';
import {
  PATH, SEO, HERO, FIELDS, QUESTIONS, PROBLEM_HINT, DECISION_OPTIONS, CHAIR_OPTIONS, PROBLEM_OPTIONS, TIMELINES, CHECKS,
  SUBMIT, SUBMITTING, ERROR, PRIVACY, PROOF, SCARCITY, THANKS_WHATSAPP, WHATSAPP_URL,
} from '../data/start';
import { metaBrowserIds } from '../lib/metaBrowserIds';
import { adFromUrl, firePixelEvents, newEventBase, qualifies } from '../utils/websiteFormEvents';
import './HomeClinic.css';
import './StartPage.css';

/**
 * /start: the website form a Meta ad sends clinic owners to (owner, 5 Dec 2026). Every word lives in src/data/start.js,
 * shared with scripts/prerender.js. No site header or menu: one job on this page (fill the form), then straight to the
 * person's own video + booking page, aumai.co.in/call/<ref>, where BM tracks how much of the video they watch.
 *
 * Mobile first (most visitors come from the Instagram / Facebook in-app browser): one column, 16 px inputs (no zoom on
 * focus), big tap targets, nothing fixed, no blur or animated layers (the iPhone in-app browser bug, 4 Dec 2026).
 * Typed answers are never cleared: an error keeps them, and a failed request can be sent again.
 */

const API = `${process.env.REACT_APP_SITE_API || 'https://site-api.aumai.co.in'}/api/aumai/apply`;
const EMPTY = { name: '', phone: '', email: '', clinic: '', city: '', decision_maker: '', chairs: '', problems: [], timeline: '' };
const ORDER = ['name', 'phone', 'email', 'clinic', 'city', 'decision_maker', 'chairs', 'problems', 'timeline'];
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
  if (!emailOk(form.email)) e.email = CHECKS.email;
  if (!form.clinic.trim()) e.clinic = CHECKS.clinic;
  if (!form.city.trim()) e.city = CHECKS.city;
  ['decision_maker', 'chairs', 'timeline'].forEach((k) => { if (!form[k]) e[k] = CHECKS[k]; });
  if (!form.problems.length) e.problems = CHECKS.problems;
  return e;
}

/** BM's booking page is served on aumai.co.in since 4 Dec 2026: stay on this site, so the Meta cookies carry over. */
const onOurSite = (url) => (typeof url === 'string' ? url.replace(/^https:\/\/bm\.aumyai\.com\/call(?=\/|$|\?)/, 'https://aumai.co.in/call') : url);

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
const Ticks = ({ name, legend, hint, options, value, onToggle, error }) => (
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
        placeholder={f.placeholder} maxLength={k === 'email' ? 160 : 120}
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
  const thanksRef = useRef(null);
  // One id per entry for its Meta events (browser and server); a retry after a failed request keeps it.
  const eventBase = useRef(null);

  useEffect(() => { if (whatsappFirst && thanksRef.current) thanksRef.current.scrollIntoView({ block: 'center' }); }, [whatsappFirst]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((cur) => (cur[name] ? { ...cur, [name]: undefined } : cur));
  };

  const toggleProblem = (v) => {
    setForm((f) => ({ ...f, problems: f.problems.includes(v) ? f.problems.filter((x) => x !== v) : [...f.problems, v] }));
    setErrors((cur) => (cur.problems ? { ...cur, problems: undefined } : cur));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const found = check(form);
    setErrors(found);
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
          clinic: form.clinic.trim(), city: form.city.trim(), decision_maker: form.decision_maker, chairs: form.chairs,
          // In the options' order, whatever order they were ticked in.
          problems: PROBLEM_OPTIONS.map((o) => o.value).filter((v) => form.problems.includes(v)), timeline: form.timeline, ad, utm: Object.keys(ad.utm).length ? ad.utm : null, meta: metaBrowserIds(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        setError(data.error || ERROR);
        setBusy(false);
        return;
      }
      firePixelEvents(eventBase.current, qualifies(form));
      const next = data.next || {};
      if (next.kind === 'book' && typeof next.url === 'string' && /^https:\/\//.test(next.url)) {
        // Straight to their own video + booking page (the button stays "Opening your video…" until it opens).
        setTimeout(() => { window.location.assign(onOurSite(next.url)); }, REDIRECT_DELAY_MS);
        return;
      }
      setWhatsappFirst(true);
      setBusy(false);
    } catch (err) {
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
        <p className="ch-eyebrow">{HERO.eyebrow}</p>
        <h1 className="st-title">{HERO.title}</h1>
        <p className="st-hook">{HERO.hook}</p>
        <p className="st-outcome">{HERO.outcome}</p>
        <p className="st-next">{HERO.next}</p>

        {whatsappFirst ? (
          <div className="ch-next-card" ref={thanksRef} role="status">
            <p className="ch-next-title">{THANKS_WHATSAPP.title}</p>
            <p className="ch-fineprint">{THANKS_WHATSAPP.body}</p>
            <a className="ch-btn ch-btn-primary ch-next-btn" href={WHATSAPP_URL}>{THANKS_WHATSAPP.button}</a>
          </div>
        ) : (
          /* Class ch-audit-form on purpose: BM's website tag counts its submit, as on /apply. */
          <form className="ch-audit-form st-form" onSubmit={submit} noValidate>
            <p className="st-filter">{HERO.filter}</p>
            <Box k="name" form={form} errors={errors} onChange={onChange} autoComplete="name" />
            <Box k="phone" form={form} errors={errors} onChange={onChange} type="tel" inputMode="tel" autoComplete="tel" />
            <Box k="email" form={form} errors={errors} onChange={onChange} type="email" inputMode="email" autoComplete="email" />
            <Box k="clinic" form={form} errors={errors} onChange={onChange} autoComplete="organization" />
            <Box k="city" form={form} errors={errors} onChange={onChange} autoComplete="address-level2" />
            <Choices name="decision_maker" legend={QUESTIONS.decision_maker} options={DECISION_OPTIONS} value={form.decision_maker} onChange={onChange} error={errors.decision_maker} />
            <Choices name="chairs" legend={QUESTIONS.chairs} options={CHAIR_OPTIONS} value={form.chairs} onChange={onChange} error={errors.chairs} />
            <Ticks name="problems" legend={QUESTIONS.problem} hint={PROBLEM_HINT} options={PROBLEM_OPTIONS} value={form.problems} onToggle={toggleProblem} error={errors.problems} />
            <Choices name="timeline" legend={QUESTIONS.timeline} options={TIMELINES} value={form.timeline} onChange={onChange} error={errors.timeline} />
            {error && <div className="ch-form-note ch-form-error" role="alert">{error}</div>}
            <button type="submit" className="ch-btn ch-btn-primary ch-audit-submit st-submit" disabled={busy}>
              {busy ? SUBMITTING : SUBMIT}
            </button>
            <p className="st-scarcity">{SCARCITY}</p>
            <p className="ch-fineprint st-privacy">{PRIVACY}</p>
          </form>
        )}

        <p className="st-proof">{PROOF}</p>
      </main>
      <footer className="st-foot">
        <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · © AUM AI
      </footer>
    </div>
  );
};

export default StartPage;
