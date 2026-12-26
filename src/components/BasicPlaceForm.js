import React, { useEffect, useState } from 'react';
import { AFTER_FORM, CHAIRS, GO, HANDOVER_ON, NEEDS, PLACE, SIGNUP_URL } from '../data/basicStart';
import { CALL } from '../data/pricing';
import { metaBrowserIds } from '../lib/metaBrowserIds';
import { sendContact } from '../lib/sendContact';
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
 * form is never counted as a registration. A form from a clinic Basic is for (1 or 2 chairs, or opening soon) also sends
 * BasicFormQualified, the event the Basic ad set learns from until registrations flow (owner, 26 Dec 2026). The class is "bs-form" on purpose: the BM website tag counts "contact-form" and
 * "ch-audit-form" as a Lead for the call funnel, and this is not one.
 */
const EMPTY = { name: '', clinic: '', chairs: '', needs: [], none: false, mobile: '', email: '' };
const WAITING = AFTER_FORM === 'wait';
const QUALIFIED_CHAIRS = ['1', '2', 'opening_soon'];
const onPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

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

  // "No, I can start right away" and the three needs never stand ticked together.
  const tick = (k) => () => setForm((f) => ({ ...f, none: false, needs: f.needs.includes(k) ? f.needs.filter((x) => x !== k) : [...f.needs, k] }));
  const tickNone = () => setForm((f) => ({ ...f, needs: [], none: !f.none }));
  const callFor = NEEDS.call.filter((k) => form.needs.includes(k)); // what our team has to do first: the call comes before the app
  const books = form.chairs === '3+' || NEEDS.SMALL_BOOKS; // may book on the page itself
  const training = !callFor.length && form.needs.includes('training');

  // Where the form leads from THIS screen: a computer signs up in the browser, a phone gets the app.
  const next = AFTER_FORM === 'app' && ready && !onPhone() ? 'web' : AFTER_FORM;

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
    let refused = ''; // on our blocked list: they go no further, not even once sign-up is open
    try {
      const ids = metaBrowserIds();
      refused = await sendContact({
        name: form.name.trim(), email: form.email.trim(), company: form.clinic.trim(), service: PLACE.service,
        message: ['AUMY BASIC: PLACE REQUESTED', `Clinic: ${form.clinic.trim()}`, `Chairs: ${CHAIRS.options.find(([k]) => k === form.chairs)[1]}`,
          `Needs to start: ${NEEDS.options.filter(([k]) => form.needs.includes(k)).map(([, label]) => label).join('; ') || (form.none ? NEEDS.none : 'not answered')}`,
          callFor.length ? `NEXT: they were asked to ${books ? 'book a call' : 'WhatsApp us. Please call them'}` : null,
          `WhatsApp: ${mobile}`, `Ad: ${adLine() || 'not from an ad'}`,
          ids.fbc || ids.fbclid ? 'Came from a Meta ad click: yes' : null].filter(Boolean).join('\n'),
      });
    } catch (err) {
      problem = err.said || PLACE.error; // what they typed stays in the form
    }
    setBusy(false);
    if (refused) { setError(refused); return; }
    // Once sign-up is open, a fault on our side never stands between a dentist and the app.
    if (problem && WAITING) { setError(problem); return; }
    setDone(full && WAITING ? 'waiting' : 'saved');
    if (onSaved) onSaved();
    try {
      if (typeof window.fbq === 'function') window.fbq('trackCustom', WAITING ? 'BasicSignup' : 'BasicForm', { content_name: 'aumy_basic' }, { eventID: `basicplace_${Date.now()}_${Math.random().toString(36).slice(2, 10)}` });
      // The clinics Basic is for (owner, 26 Dec 2026: the ad set learns from the "form but qualified ones"): 1 or 2 chairs, or
      // opening soon. A bigger clinic's form is still a BasicForm, and is offered the call; it never teaches the Basic ads.
      if (typeof window.fbq === 'function' && !WAITING && QUALIFIED_CHAIRS.includes(form.chairs)) window.fbq('trackCustom', 'BasicFormQualified', { content_name: 'aumy_basic' }, { eventID: `basicq_${Date.now()}_${Math.random().toString(36).slice(2, 10)}` });
    } catch (err) { /* the tag must never break the page */ }
    // A moment for the tag to leave and the words to be read. /app sends a phone to its own store. A bigger clinic
    // chooses for itself: the call or the app. So does a clinic that asked for something we do together, or for training.
    if (!WAITING && form.chairs !== '3+' && !callFor.length && !training) setTimeout(() => window.location.assign(next === 'app' ? '/app?from=basic-form' : withAdTags(SIGNUP_URL)), 1200);
  };

  const say = WAITING
    ? {
      title: full ? PLACE.fullTitle : PLACE.title, intro: full ? PLACE.fullIntro : PLACE.intro, submit: full ? PLACE.fullSubmit : PLACE.submit,
      doneTitle: done === 'waiting' ? PLACE.fullDoneTitle : PLACE.doneTitle, done: done === 'waiting' ? PLACE.fullDone : PLACE.done,
    }
    : { title: GO.title, intro: GO.intro[next], submit: GO.submit[next], doneTitle: GO.doneTitle[next], done: GO.done[next] };

  return (
    <section className="bs-place" id="place">
      <div className="bs-wrap">
        {done ? (
          <div role="status">
            {callFor.length > 0 && (
              <div className="bs-call" data-testid="basic-call">
                <h2>{NEEDS.callTitle}</h2>
                <p>{callFor.map((k) => NEEDS.callText[k]).join(' ')} {books ? NEEDS.callNext : NEEDS.waNext}</p>
                <p><a className="ch-btn bs-cta" href={books ? CALL.to : NEEDS.waLink}>{books ? NEEDS.callCta : NEEDS.waCta}</a></p>
                <p className="bs-bigger"><a href="tel:+918007189868">{NEEDS.phone}</a></p>
                <p className="bs-still">{NEEDS.still[done === 'waiting' ? 'full' : AFTER_FORM]}</p>
              </div>
            )}
            {!callFor.length && <h2>{say.doneTitle}</h2>}
            {!(callFor.length && WAITING) && <p>{say.done}</p>}
            {!callFor.length && !WAITING && <p className="bs-start">{NEEDS.start}</p>}
            {training && <p className="bs-bigger">{NEEDS.training}{form.chairs !== '3+' && <> <a href={books ? CALL.to : NEEDS.waLink}>{books ? NEEDS.trainingCall : NEEDS.trainingWa}</a></>}</p>}
            {next === 'app' && <div className="bs-badges"><StoreBadge store="android" /><StoreBadge store="ios" /></div>}
            {next === 'app' && <p className="bs-bigger"><a href={withAdTags(SIGNUP_URL)}>{GO.browser}</a></p>}
            {next === 'web' && <p><a className="ch-btn bs-cta" href={withAdTags(SIGNUP_URL)}>{GO.webLink}</a></p>}
            {form.chairs === '3+' && !callFor.length && <p className="bs-bigger">{CHAIRS.bigger} <a href={CALL.to}>{CHAIRS.biggerCta}</a></p>}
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
              <fieldset className="bs-chairs bs-needs">
                <legend>{NEEDS.label}</legend>
                {NEEDS.options.map(([value, label]) => (
                  <label key={value} className={form.needs.includes(value) ? 'on' : ''}>
                    <input type="checkbox" checked={form.needs.includes(value)} onChange={tick(value)} disabled={!ready} />{label}
                  </label>
                ))}
                <label className={form.none ? 'on' : ''}>
                  <input type="checkbox" checked={form.none} onChange={tickNone} disabled={!ready} />{NEEDS.none}
                </label>
              </fieldset>
              <label>WhatsApp number<input type="tel" inputMode="tel" value={form.mobile} onChange={set('mobile')} autoComplete="tel" maxLength={20} required disabled={!ready} /></label>
              <label>Email<input type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={160} required disabled={!ready} /></label>
              {error && <p className="bs-error" role="alert">{error}</p>}
              <button type="submit" className="ch-btn bs-cta" disabled={busy || !ready}>{busy ? PLACE.busy : say.submit}</button>
              <p className="bs-consent">{PLACE.consent} <a href="/privacy">Privacy</a></p>
              <p className="bs-consent bs-agree">{PLACE.agree.before} <a href={PLACE.agree.href} target="_blank" rel="noopener">{PLACE.agree.link}</a>{PLACE.agree.after}</p>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
