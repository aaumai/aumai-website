import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ADS_PARTNER as P } from '../data/adsPartner';
import { numberProblem } from '../lib/basicFilmOptin';
import { sendContact } from '../lib/sendContact';
import { setNoindex, setPageSeo } from '../utils/seo';
import './AdsPartnerPage.css';

/**
 * /ads-partner: a Meta ads specialist applies to work with us (owner, 31 Dec 2026). Words: src/data/adsPartner.js. Ad
 * traffic only: logo, no menu, noindex, not in the sitemap.
 *
 * What is typed goes to our contact service and to nobody else: our website tag and Meta's pixel read the fields of any
 * form around a tapped button. They listen on `document`, so taps in this form are taken on `window`, one step before
 * them, and end there (as in src/components/BasicFilmOptin.js). React hears no tap in the form either, so the fields are
 * the browser's own (not controlled by React) and are read when the button is pressed.
 *
 * Three steps, all kept in the page (the others only hidden). People leave to copy their Ad Library links and Facebook's
 * own browser often reloads, so the answers and the step are kept on their device until sent, for 7 days at most.
 */
export const DRAFT_KEY = 'aumy_ads_partner_draft';
const DRAFT_DAYS = 7;
const STEPS = [
  ['name', 'whatsapp', 'email', 'city', 'work', 'share'],
  ['clinics', 'names', 'library', 'ads', 'spend', 'treatment', 'adspend', 'leads', 'came', 'screenshot'],
  ['funnel', 'steps', 'writer', 'makes', 'test', 'capacity'],
];
const FIELDS = STEPS.flat();
const MANY = ['funnel', 'makes'];
const NEEDS_CLINIC = ['names', 'library', 'treatment', 'adspend', 'leads', 'came', 'screenshot'];
const LINK = /(https?:\/\/[^\s.]+\.\S+|www\.\S+\.\S+|\b[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}\/\S+)/i;
const LIBRARY = /(^|[\s(<:,])(https?:\/\/)?((www|m|web)\.)?(facebook|fb)\.com\/ads\/library(?![\w-])/i;

const readForm = (form) => {
  const data = new FormData(form);
  const v = {};
  FIELDS.forEach((k) => { v[k] = MANY.includes(k) ? data.getAll(k) : String(data.get(k) || '').trim(); });
  v.noad = data.has('noad');
  return v;
};
const noClinicYet = (v) => v.clinics === P.options.clinics[0];

const problemsIn = (v, keys) => {
  const good = {
    name: (x) => (x.match(/\p{L}/gu) || []).length >= 2,
    whatsapp: (x) => !numberProblem(x),
    email: (x) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x),
    city: (x) => x.length >= 2,
    library: (x) => v.noad || LIBRARY.test(x),
    ads: (x) => LINK.test(x),
    screenshot: () => true,
    steps: (x) => x.length >= 40,
    test: (x) => x.length >= 20,
  };
  const out = {};
  keys.forEach((k) => {
    if (noClinicYet(v) && NEEDS_CLINIC.includes(k)) return;
    if (!(good[k] ? good[k](v[k]) : v[k].length > 0)) out[k] = P.problems[k];
  });
  return out;
};

const messageFrom = (v, from) => {
  const none = noClinicYet(v);
  const c = (x) => (none || !x ? '-' : x);
  const library = [v.noad ? P.noAd : '', v.library].filter(Boolean).join('\n');
  return [
    'YOU',
    `WhatsApp: ${fullNumber(v.whatsapp)}`,
    `City: ${v.city}`,
    `Works: ${v.work}`,
    `Share, no salary: ${v.share}`,
    '',
    'PROOF',
    `Dental clinics: ${v.clinics}`,
    `Which clinics:\n${c(v.names)}`,
    `Ad Library:\n${c(library)}`,
    `Own ads:\n${v.ads}`,
    `Client spend a month: ${v.spend}`,
    `Best clinic, treatment: ${c(v.treatment)}`,
    `Best clinic, ad spend (₹): ${c(v.adspend)}`,
    `Best clinic, leads: ${c(v.leads)}`,
    `Best clinic, patients who came: ${c(v.came)}`,
    `Numbers screenshot: ${c(v.screenshot)}`,
    '',
    'HOW THEY WORK',
    `Funnel: ${v.funnel.join(', ')}`,
    `Ad to chair:\n${v.steps}`,
    `Writes texts: ${v.writer}`,
    `Makes: ${v.makes.join(', ')}`,
    `2-line test:\n${v.test}`,
    `New clinics next month: ${v.capacity}`,
    '',
    `From ad: ${from}`,
  ].join('\n');
};

// The draft. A browser that blocks storage simply keeps nothing.
const dropDraft = () => { try { window.localStorage.removeItem(DRAFT_KEY); } catch (e) { /* nothing kept */ } };
const saveDraft = (form, step) => {
  try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ at: Date.now(), step, values: readForm(form) })); } catch (e) { /* nothing kept */ }
};
const restoreDraft = (form) => {
  try {
    const d = JSON.parse(window.localStorage.getItem(DRAFT_KEY) || 'null');
    if (!d) return 0;
    if (!d.values || !(Date.now() - d.at < DRAFT_DAYS * 86400000)) { dropDraft(); return 0; }
    Array.from(form.elements).forEach((el) => {
      const kept = d.values[el.name];
      if (!el.name || kept === undefined) return;
      if (el.type === 'radio') el.checked = kept === el.value;
      else if (el.type === 'checkbox') el.checked = Array.isArray(kept) ? kept.includes(el.value) : kept === true;
      else el.value = String(kept);
    });
    return [0, 1, 2].includes(d.step) ? d.step : 0;
  } catch (e) { return 0; }
};

const fullNumber = (raw) => (raw.startsWith('+') ? raw : `+91 ${raw.replace(/\D/g, '').slice(-10)}`);
const firstName = (name) => {
  const words = name.split(/\s+/);
  return words.find((w) => !/^(dr|mr|mrs|ms)\.?$/i.test(w)) || words[0];
};

// Meta hears only that an application was sent, never anything that was typed. Not one of the events our sales ads use.
const tellPixel = () => {
  try {
    window.fbq('track', 'SubmitApplication', { content_name: 'ads_partner' }, { eventID: `adspartner_${Date.now()}_${Math.random().toString(36).slice(2, 10)}` });
  } catch (e) { /* the application is sent either way */ }
};

const AdsPartnerPage = () => {
  const [from] = useState(() => {
    const q = new URLSearchParams(window.location.search);
    return [q.get('utm_content'), q.get('ad_id')].filter(Boolean).join(' / ').slice(0, 300) || '-';
  });
  const [problems, setProblems] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [thanks, setThanks] = useState('');
  const [step, setStep] = useState(0);
  const [hide, setHide] = useState({ none: false, noad: false });
  const stepNow = useRef(0);
  stepNow.current = step;
  const title = useRef(null);
  const timer = useRef(null);
  const form = useRef(null);
  const busy = useRef(false);
  const done = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setPageSeo({ title: P.title, description: P.description, canonical: `https://aumai.co.in${P.path}` });
    return setNoindex();
  }, []);

  useEffect(() => { if (thanks && done.current) done.current.focus(); }, [thanks]);

  // Shows a step with its problems, then puts the person on the first one, or on the step's title.
  const show = (n, found) => {
    flushSync(() => { setStep(n); setProblems(found); });
    stepNow.current = n;
    const key = STEPS[n].find((k) => found[k]);
    const el = key ? form.current.querySelector(`[name="${key}"]`) : title.current;
    el.focus({ preventScroll: true });
    if (el.scrollIntoView) el.scrollIntoView({ block: key ? 'center' : 'start' });
  };
  const move = (n) => { show(n, {}); saveDraft(form.current, n); };

  const press = async (act) => {
    if (busy.current) return;
    setError('');
    const now = stepNow.current;
    if (act === 'back') { move(now - 1); return; }
    const v = readForm(form.current);
    const here = problemsIn(v, STEPS[now]);
    if (Object.keys(here).length) { show(now, here); return; }
    if (now < 2) { move(now + 1); return; }
    const found = problemsIn(v, FIELDS);
    const wrong = STEPS.findIndex((keys) => keys.some((k) => found[k]));
    if (wrong >= 0) { show(wrong, found); return; }
    setProblems({});
    busy.current = true;
    setSending(true);
    try {
      const refused = await sendContact({ name: v.name, email: v.email, company: v.city, service: 'Meta ads partner', message: messageFrom(v, from) });
      if (refused) setError(refused);
      else {
        clearTimeout(timer.current);
        timer.current = 'sent';
        dropDraft();
        tellPixel();
        setThanks(P.thanks(firstName(v.name)));
        return;
      }
    } catch (e) {
      setError(P.failed);
    }
    busy.current = false;
    setSending(false);
  };
  const go = useRef(press);
  go.current = press;

  useLayoutEffect(() => {
    const f = form.current;
    const look = () => { const v = readForm(f); setHide({ none: noClinicYet(v), noad: v.noad }); };
    const restored = restoreDraft(f);
    stepNow.current = restored;
    setStep(restored);
    look();
    const take = (e) => {
      const t = e.target;
      if (!f || !(t instanceof Element) || !f.contains(t)) return;
      e.stopImmediatePropagation();
      const button = t.closest('button');
      if (e.type === 'submit' || button) { e.preventDefault(); go.current(button && button.dataset.act); }
    };
    const keep = () => {
      if (timer.current === 'sent') return;
      clearTimeout(timer.current);
      timer.current = null;
      saveDraft(f, stepNow.current);
    };
    // Only what was typed and not yet written: leaving the page does not wait for the delay.
    const leaving = () => { if (timer.current && timer.current !== 'sent') keep(); };
    // The browser's own events: what is being put right loses its red line, and the answers are kept.
    const fixed = (e) => {
      const k = e.target.name === 'noad' ? 'library' : e.target.name;
      setProblems((p) => (p[k] ? { ...p, [k]: undefined } : p));
      look();
      if (timer.current === 'sent') return;
      clearTimeout(timer.current);
      timer.current = setTimeout(keep, 300);
    };
    window.addEventListener('click', take, true);
    window.addEventListener('submit', take, true);
    window.addEventListener('pagehide', leaving);
    document.addEventListener('visibilitychange', leaving);
    f.addEventListener('input', fixed);
    f.addEventListener('change', fixed);
    return () => {
      leaving();
      window.removeEventListener('click', take, true);
      window.removeEventListener('submit', take, true);
      window.removeEventListener('pagehide', leaving);
      document.removeEventListener('visibilitychange', leaving);
      f.removeEventListener('input', fixed);
      f.removeEventListener('change', fixed);
    };
  }, []);

  const said = (k) => <p id={`ap-${k}-e`} className="ap-problem" role="alert">{problems[k] || ''}</p>;
  const about = (k) => [P.hints[k] && `ap-${k}-h`, problems[k] && `ap-${k}-e`].filter(Boolean).join(' ') || undefined;
  const star = (needed) => needed && <span aria-hidden="true"> *</span>;
  const hint = (k) => P.hints[k] && <p id={`ap-${k}-h`} className="ap-hint">{P.hints[k]}</p>;
  const field = (k, more, { Tag = 'input', needed = true, hidden, children } = {}) => (
    <div className="ap-field" hidden={hidden}>
      <label htmlFor={`ap-${k}`}>{P.labels[k]}{star(needed)}</label>
      {hint(k)}
      <Tag id={`ap-${k}`} name={k} required={needed} aria-invalid={problems[k] ? true : undefined} aria-describedby={about(k)} {...more} />
      {said(k)}
      {children}
    </div>
  );
  const area = (k, opts) => field(k, { rows: 4, maxLength: 1500 }, { Tag: 'textarea', ...opts });
  const short = (k, more, opts) => field(k, { type: 'text', maxLength: 80, ...more }, opts);
  const taps = (k) => (
    <fieldset className="ap-field" aria-describedby={about(k)}>
      <legend>{P.labels[k]}{star(true)}</legend>
      {hint(k)}
      <div className="ap-taps">
        {P.options[k].map((o) => (
          <label key={o} className="ap-tap">
            <input type={MANY.includes(k) ? 'checkbox' : 'radio'} name={k} value={o} aria-invalid={problems[k] ? true : undefined} />
            <span>{o}</span>
          </label>
        ))}
      </div>
      {said(k)}
    </fieldset>
  );

  return (
    <main className="ap">
      <header className="ap-top">
        <img src="/aumy-waves-lockup-light.png" alt="Aumy by AUM AI" width="147" height="48" />
      </header>
      <div className="ap-wrap">
        <h1>{P.h1}</h1>
        <p className="ap-line">{P.line}</p>
        <div className="ap-blocks">
          {P.blocks.map((b) => (
            <section key={b.title} className="ap-block">
              <h2>{b.title}</h2>
              <ul>{b.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            </section>
          ))}
        </div>
        <p className="ap-notfit">{P.notFit}</p>

        {thanks && <p ref={done} className="ap-thanks" role="status" tabIndex={-1}>{thanks}</p>}
        {/* Kept in the page after sending, only hidden: its listeners go with it when the page goes. */}
        <form ref={form} className="ap-form" noValidate aria-labelledby="ap-title" hidden={!!thanks}>
          <h2 id="ap-title">{P.formTitle}</h2>
          <p className="ap-note">{P.formNote}</p>
          <h3 ref={title} className="ap-step" tabIndex={-1}>{P.stepTitle(step + 1, P.steps[step])}</h3>
          <div className="ap-bar" aria-hidden="true"><div style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>

          <div hidden={step !== 0}>
            {short('name', { autoComplete: 'name', autoCapitalize: 'words' })}
            {short('whatsapp', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', maxLength: 25 })}
            {short('email', { type: 'email', autoComplete: 'email', maxLength: 120 })}
            {short('city', { autoComplete: 'address-level2', autoCapitalize: 'words' })}
            {taps('work')}
            {taps('share')}
          </div>

          <div hidden={step !== 1}>
            {taps('clinics')}
            {area('names', { hidden: hide.none })}
            {area('library', {
              hidden: hide.none,
              needed: !hide.noad,
              children: (
                <div className="ap-taps ap-below">
                  <label className="ap-tap">
                    <input type="checkbox" name="noad" value="yes" />
                    <span>{P.noAd}</span>
                  </label>
                </div>
              ),
            })}
            {area('ads')}
            {taps('spend')}
            <div className="ap-group" hidden={hide.none}>
              <h4>{P.bestTitle}</h4>
              {short('treatment')}
              {short('adspend')}
              {short('leads')}
              {short('came')}
              {short('screenshot', { inputMode: 'url', maxLength: 500 }, { needed: false })}
            </div>
          </div>

          <div hidden={step !== 2}>
            {taps('funnel')}
            {area('steps')}
            {taps('writer')}
            {taps('makes')}
            {area('test')}
            {taps('capacity')}
          </div>

          <p className="ap-failed" role="alert">{error}</p>
          <button type="submit" className="ap-send" data-act="next" disabled={sending}>
            {step < 2 ? P.next : sending ? P.sending : P.send}
          </button>
          {step > 0 && <button type="button" className="ap-back" data-act="back" disabled={sending}>{P.back}</button>}
        </form>
      </div>
    </main>
  );
};

export default AdsPartnerPage;
