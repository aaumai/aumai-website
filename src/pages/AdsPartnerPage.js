import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
 */
const FIELDS = ['name', 'whatsapp', 'email', 'city', 'clinics', 'spend', 'makes', 'ads', 'result'];
const LINK = /(https?:\/\/[^\s.]+\.\S+|www\.\S+\.\S+|\b[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}\/\S+)/i;

const readForm = (form) => {
  const data = new FormData(form);
  const v = {};
  FIELDS.forEach((k) => { v[k] = String(data.get(k) || '').trim(); });
  v.makes = data.getAll('makes');
  return v;
};

const problemsIn = (v) => {
  const bad = {
    name: (v.name.match(/\p{L}/gu) || []).length < 2,
    whatsapp: !!numberProblem(v.whatsapp),
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email),
    city: v.city.length < 2,
    clinics: !v.clinics,
    spend: !v.spend,
    makes: !v.makes.length,
    ads: !LINK.test(v.ads),
    result: v.result.length < 10,
  };
  const out = {};
  FIELDS.forEach((k) => { if (bad[k]) out[k] = P.problems[k]; });
  return out;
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
  const form = useRef(null);
  const busy = useRef(false);
  const done = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setPageSeo({ title: P.title, description: P.description, canonical: `https://aumai.co.in${P.path}` });
    return setNoindex();
  }, []);

  useEffect(() => { if (thanks && done.current) done.current.focus(); }, [thanks]);

  const send = async () => {
    if (busy.current) return;
    const v = readForm(form.current);
    const found = problemsIn(v);
    setProblems(found);
    setError('');
    const first = FIELDS.find((k) => found[k]);
    if (first) { form.current.querySelector(`[name="${first}"]`).focus(); return; }
    busy.current = true;
    setSending(true);
    const message = [
      `WhatsApp: ${fullNumber(v.whatsapp)}`,
      `City: ${v.city}`,
      `Dental clinics: ${v.clinics}`,
      `Ad spend a month: ${v.spend}`,
      `Makes: ${v.makes.join(', ')}`,
      '',
      'Best result:',
      v.result,
      '',
      'Ads:',
      v.ads,
      '',
      `From ad: ${from}`,
    ].join('\n');
    try {
      const refused = await sendContact({ name: v.name, email: v.email, company: v.city, service: 'Meta ads partner', message });
      if (refused) setError(refused);
      else { tellPixel(); setThanks(P.thanks(firstName(v.name))); return; }
    } catch (e) {
      setError(P.failed);
    }
    busy.current = false;
    setSending(false);
  };
  const go = useRef(send);
  go.current = send;

  useLayoutEffect(() => {
    const take = (e) => {
      const t = e.target;
      if (!form.current || !(t instanceof Element) || !form.current.contains(t)) return;
      e.stopImmediatePropagation();
      if (e.type === 'submit' || t.closest('button')) { e.preventDefault(); go.current(); }
    };
    // The browser's own events: what is being put right loses its red line.
    const fixed = (e) => { const k = e.target.name; setProblems((p) => (p[k] ? { ...p, [k]: undefined } : p)); };
    const f = form.current;
    window.addEventListener('click', take, true);
    window.addEventListener('submit', take, true);
    f.addEventListener('input', fixed);
    f.addEventListener('change', fixed);
    return () => {
      window.removeEventListener('click', take, true);
      window.removeEventListener('submit', take, true);
      f.removeEventListener('input', fixed);
      f.removeEventListener('change', fixed);
    };
  }, []);

  const said = (k) => <p id={`ap-${k}-e`} className="ap-problem" role="alert">{problems[k] || ''}</p>;
  const about = (k) => [P.hints[k] && `ap-${k}-h`, problems[k] && `ap-${k}-e`].filter(Boolean).join(' ') || undefined;
  const field = (k, more, Tag = 'input') => (
    <div className="ap-field">
      <label htmlFor={`ap-${k}`}>{P.labels[k]} <span aria-hidden="true">*</span></label>
      {P.hints[k] && <p id={`ap-${k}-h`} className="ap-hint">{P.hints[k]}</p>}
      <Tag id={`ap-${k}`} name={k} required aria-invalid={problems[k] ? true : undefined} aria-describedby={about(k)} {...more} />
      {said(k)}
    </div>
  );
  const taps = (k, options, type) => (
    <fieldset className="ap-field" aria-describedby={about(k)}>
      <legend>{P.labels[k]} <span aria-hidden="true">*</span></legend>
      {P.hints[k] && <p id={`ap-${k}-h`} className="ap-hint">{P.hints[k]}</p>}
      <div className="ap-taps">
        {options.map((o) => (
          <label key={o} className="ap-tap">
            <input type={type} name={k} value={o} aria-invalid={problems[k] ? true : undefined} />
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
          {field('name', { type: 'text', autoComplete: 'name', autoCapitalize: 'words', maxLength: 80 })}
          {field('whatsapp', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', maxLength: 25 })}
          {field('email', { type: 'email', autoComplete: 'email', maxLength: 120 })}
          {field('city', { type: 'text', autoComplete: 'address-level2', autoCapitalize: 'words', maxLength: 80 })}
          {taps('clinics', P.clinics, 'radio')}
          {taps('spend', P.spend, 'radio')}
          {taps('makes', P.makes, 'checkbox')}
          {field('ads', { rows: 4, maxLength: 1500 }, 'textarea')}
          {field('result', { rows: 4, maxLength: 1500 }, 'textarea')}
          <p className="ap-failed" role="alert">{error}</p>
          <button type="submit" className="ap-send" disabled={sending}>{sending ? P.sending : P.send}</button>
        </form>
      </div>
    </main>
  );
};

export default AdsPartnerPage;
