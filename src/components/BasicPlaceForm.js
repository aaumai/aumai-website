import React, { useEffect, useState } from 'react';
import { PLACE } from '../data/basicStart';
import { metaBrowserIds } from '../lib/metaBrowserIds';

/**
 * /basic while sign-up is not open yet (owner, 24 Dec 2026: publish the small-clinic ads now). Four fields, stored and
 * emailed to the owner by the site's own contact service; nothing is sent to the person automatically. A saved place
 * fires BasicSignup once, the event the two ad sets learn from. The class is "bs-form" on purpose: the BM website tag
 * counts "contact-form" and "ch-audit-form" as a Lead for the call funnel, and this is not one.
 */
const API = 'https://site-api.aumai.co.in/api/aumai/contact';
const EMPTY = { name: '', clinic: '', mobile: '', email: '' };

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
    const mobile = indianMobile(form.mobile);
    if (!mobile) { setError(PLACE.badMobile); return; }
    setBusy(true);
    setError('');
    try {
      const ids = metaBrowserIds();
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(), email: form.email.trim(), company: form.clinic.trim(), service: PLACE.service,
          message: ['AUMY BASIC: PLACE REQUESTED', `Clinic: ${form.clinic.trim()}`, `WhatsApp: ${mobile}`, `Ad: ${adLine() || 'not from an ad'}`,
            ids.fbc || ids.fbclid ? 'Came from a Meta ad click: yes' : null].filter(Boolean).join('\n'),
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.success) { setError(data.error || PLACE.error); return; }
      setDone(full ? 'waiting' : 'saved');
      if (onSaved) onSaved();
      try {
        if (typeof window.fbq === 'function') window.fbq('trackCustom', 'BasicSignup', { content_name: 'aumy_basic' }, { eventID: `basicplace_${Date.now()}_${Math.random().toString(36).slice(2, 10)}` });
      } catch (err) { /* the tag must never break the page */ }
    } catch (err) {
      setError(PLACE.error); // what they typed stays in the form
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bs-place" id="place">
      <div className="bs-wrap">
        {done ? (
          <div role="status"><h2>{done === 'waiting' ? PLACE.fullDoneTitle : PLACE.doneTitle}</h2><p>{done === 'waiting' ? PLACE.fullDone : PLACE.done}</p></div>
        ) : (
          <>
            <h2>{full ? PLACE.fullTitle : PLACE.title}</h2>
            <p>{full ? PLACE.fullIntro : PLACE.intro}</p>
            <form className="bs-form" onSubmit={submit}>
              <label>Your name<input type="text" value={form.name} onChange={set('name')} autoComplete="name" minLength={2} maxLength={120} required disabled={!ready} /></label>
              <label>Clinic name and city<input type="text" value={form.clinic} onChange={set('clinic')} autoComplete="organization" maxLength={160} required disabled={!ready} /></label>
              <label>WhatsApp number<input type="tel" inputMode="tel" value={form.mobile} onChange={set('mobile')} autoComplete="tel" maxLength={20} required disabled={!ready} /></label>
              <label>Email<input type="email" value={form.email} onChange={set('email')} autoComplete="email" maxLength={160} required disabled={!ready} /></label>
              {error && <p className="bs-error" role="alert">{error}</p>}
              <button type="submit" className="ch-btn bs-cta" disabled={busy || !ready}>{busy ? PLACE.busy : (full && PLACE.fullSubmit) || PLACE.submit}</button>
              <p className="bs-consent">{PLACE.consent} <a href="/privacy">Privacy</a></p>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
