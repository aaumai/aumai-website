import React, { useEffect, useState } from 'react';
import { AFTER_FORM, CHAIRS, GO, HANDOVER_ON, PLACE, SIGNUP_URL } from '../data/basicStart';
import { CALL } from '../data/pricing';
import { metaBrowserIds } from '../lib/metaBrowserIds';
import { handOverBasicForm } from '../lib/basicFormHandover';
import { withAdTags } from '../lib/withAdTags';
import { StoreBadge } from './AppDownload';

/**
 * The short form on /basic, before the sign-up or the app download (AFTER_FORM in src/data/basicStart.js). Stored and
 * emailed to the owner by the site's own contact service; nothing is sent to the person automatically.
 *
 * Meta: the two ad sets learn from BasicSignup, which means a clinic REGISTERED (owner, 25 Dec 2026: "the optimisation will
 * still be on registration inside the mobile app before making the payment"). Our server sends that one. While nobody can
 * register yet, a saved place stands in for it; from the day sign-up opens this form sends BasicForm instead, so a filled
 * form is never counted as a registration. The class is "bs-form" on purpose: the BM website tag counts "contact-form" and
 * "ch-audit-form" as a Lead for the call funnel, and this is not one.
 */
const API = 'https://site-api.aumai.co.in/api/aumai/contact';
const EMPTY = { name: '', clinic: '', chairs: '', mobile: '', email: '' };
const WAITING = AFTER_FORM === 'wait';

/** "+91 98220 41377", "098220 41377" and "9822041377" are the same mobile; anything else is null. */
export function indianMobile(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

function adLine() {
  try {
    const q = new URLSearchParams(window.location.search);
    return ['campaign_id', 'adset_id', 'ad_id', 'utm_source', 'utm_term'].filter((k) => q.get(k)).map((k) => `${k}=${q.get(k).slice(0, 80)}`).join(' ');
  } catch (e) { return ''; }
}

export default function BasicPlaceForm({ full = false, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [ready, setReady] = useState(false); // the page shows before its code arrives: nothing typed in that second may be lost
  useEffect(() => setReady(true), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(''); // '' | 'saved' | 'waiting': fixed when sent, whatever the counter does after
  const set = (k) => (e) => { const { value } = e.target; setForm((f) => ({ ...f, [k]: value })); };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!form.chairs) { setError(CHAIRS.missing); return; }
    const mobile = indianMobile(form.mobile);
    if (!mobile) { setError(PLACE.badMobile); return; }
    setBusy(true);
    setError('');
    if (HANDOVER_ON) handOverBasicForm({ name: form.name.trim(), clinic: form.clinic.trim(), mobile, email: form.email.trim(), chairs: form.chairs });
    let problem = '';
    try {
      const ids = metaBrowserIds();
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(), email: form.email.trim(), company: form.clinic.trim(), service: PLACE.service,
          message: ['AUMY BASIC: PLACE REQUESTED', `Clinic: ${form.clinic.trim()}`, `Chairs: ${CHAIRS.options.find(([k]) => k === form.chairs)[1]}`,
            `WhatsApp: ${mobile}`, `Ad: ${adLine() || 'not from an ad'}`,
            ids.fbc || ids.fbclid ? 'Came from a Meta ad click: yes' : null].filter(Boolean).join('\n'),
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.success) problem = data.error || PLACE.error;
    } catch (err) {
      problem = PLACE.error; // what they typed stays in the form
    }
    setBusy(false);
    // Once sign-up is open, a fault on our side never stands between a dentist and the app.
    if (problem && WAITING) { setError(problem); return; }
    setDone(full && WAITING ? 'waiting' : 'saved');
    if (onSaved) onSaved();
    try {
      if (typeof window.fbq === 'function') window.fbq('trackCustom', WAITING ? 'BasicSignup' : 'BasicForm', { content_name: 'aumy_basic' }, { eventID: `basicplace_${Date.now()}_${Math.random().toString(36).slice(2, 10)}` });
    } catch (err) { /* the tag must never break the page */ }
    // A moment for the tag to leave and the words to be read. /app sends a phone to its own store. A bigger clinic
    // chooses for itself: the call or the app.
    if (!WAITING && form.chairs !== '3+') setTimeout(() => window.location.assign(AFTER_FORM === 'app' ? '/app?from=basic-form' : withAdTags(SIGNUP_URL)), 1200);
  };

  const say = WAITING
    ? {
      title: full ? PLACE.fullTitle : PLACE.title, intro: full ? PLACE.fullIntro : PLACE.intro, submit: full ? PLACE.fullSubmit : PLACE.submit,
      doneTitle: done === 'waiting' ? PLACE.fullDoneTitle : PLACE.doneTitle, done: done === 'waiting' ? PLACE.fullDone : PLACE.done,
    }
    : { title: GO.title, intro: GO.intro[AFTER_FORM], submit: GO.submit[AFTER_FORM], doneTitle: GO.doneTitle[AFTER_FORM], done: GO.done[AFTER_FORM] };

  return (
    <section className="bs-place" id="place">
      <div className="bs-wrap">
        {done ? (
          <div role="status">
            <h2>{say.doneTitle}</h2>
            <p>{say.done}</p>
            {AFTER_FORM === 'app' && <div className="bs-badges"><StoreBadge store="android" /><StoreBadge store="ios" /></div>}
            {AFTER_FORM === 'web' && <p><a className="ch-btn bs-cta" href={withAdTags(SIGNUP_URL)}>{GO.webLink}</a></p>}
            {form.chairs === '3+' && <p className="bs-bigger">{CHAIRS.bigger} <a href={CALL.to}>{CHAIRS.biggerCta}</a></p>}
          </div>
        ) : (
          <>
            <h2>{say.title}</h2>
            <p>{say.intro}</p>
            <form className="bs-form" onSubmit={submit}>
              <label>Your name<input type="text" value={form.name} onChange={set('name')} autoComplete="name" minLength={2} maxLength={120} required disabled={!ready} /></label>
              <label>Clinic name and city<input type="text" value={form.clinic} onChange={set('clinic')} autoComplete="organization" maxLength={160} required disabled={!ready} /></label>
              <fieldset className="bs-chairs">
                <legend>{CHAIRS.label}</legend>
                {CHAIRS.options.map(([value, label]) => (
                  <label key={value} className={form.chairs === value ? 'on' : ''}>
                    <input type="radio" name="chairs" value={value} checked={form.chairs === value} onChange={set('chairs')} required disabled={!ready} />{label}
                  </label>
                ))}
              </fieldset>
              <label>WhatsApp number<input type="tel" inputMode="tel" value={form.mobile} onChange={set('mobile')} autoComplete="tel" maxLength={20} required disabled={!ready} /></label>
              <label>Email<input type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={160} required disabled={!ready} /></label>
              {error && <p className="bs-error" role="alert">{error}</p>}
              <button type="submit" className="ch-btn bs-cta" disabled={busy || !ready}>{busy ? PLACE.busy : say.submit}</button>
              <p className="bs-consent">{PLACE.consent} <a href="/privacy">Privacy</a></p>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
