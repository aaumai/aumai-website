import React, { useEffect, useRef, useState } from 'react';
import { OPTIN } from '../data/basicFilmOptin';
import { nameProblem, numberProblem } from '../lib/basicFilmOptin';

/**
 * The form in front of the film on /basic (owner, 27 Dec 2026): name and WhatsApp number, then the film. Words:
 * src/data/basicFilmOptin.js. `onWatch({ name, phone, trap })` runs INSIDE the tap, because Instagram's and Facebook's own
 * browsers only let a film start there.
 *
 * What is typed goes to us and to nobody else: our website tag and Meta's pixel read the fields of any form around a tapped
 * button. They listen on `document`, so taps in this form are taken on `window`, one step before them, and end there
 * (src/lib/basicFilmGate.js does it until this code runs). The class is not one the tag counts as a lead form.
 *
 * The page shows before its code arrives, so the fields are not controlled by React: nothing typed in that time is lost.
 */
const BasicFilmOptin = ({ onWatch, minutes }) => {
  const form = useRef(null);
  const name = useRef(null);
  const phone = useRef(null);
  const trap = useRef(null);
  const end = useRef(null);
  const [problem, setProblem] = useState({});
  const go = useRef(null);
  go.current = () => {
    const found = { name: nameProblem(name.current.value), phone: numberProblem(phone.current.value) };
    setProblem(found);
    if (found.name || found.phone) { (found.name ? name : phone).current.focus(); return; }
    onWatch({ name: name.current.value, phone: phone.current.value, trap: trap.current.value });
  };

  useEffect(() => {
    const take = (e) => {
      const t = e.target;
      if (!form.current || !(t instanceof Element) || !form.current.contains(t)) return;
      e.stopImmediatePropagation();
      if (e.type === 'submit' || t.closest('button')) { e.preventDefault(); go.current(); }
    };
    window.addEventListener('click', take, true);
    window.addEventListener('submit', take, true);
    const early = window.bsFilmGate === 'tapped';
    window.bsFilmGate = 'on';
    if (early) go.current(); // they tapped before this code was here
    return () => { window.removeEventListener('click', take, true); window.removeEventListener('submit', take, true); window.bsFilmGate = undefined; };
  }, []);

  // The download bar at the foot of a phone's screen stays away while it would lie over this form's button or the line
  // under it, and, once somebody has begun to fill the form, while any of it is on the screen: right under a filled field
  // it would pass for the form's own button. The rest of the time it is there, as before.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined; // no download bar either (BasicStart.js)
    const root = document.documentElement;
    const f = form.current;
    const out = new Set(); // which of the two are off the screen, as far as we know
    let begun = false;
    const tell = () => root.classList.toggle('bs-asking', !out.has(end.current) || (begun && !out.has(f)));
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) out.delete(e.target); else out.add(e.target); }); if (end.current) tell(); });
    const begin = () => { begun = true; tell(); };
    tell();
    io.observe(f);
    io.observe(end.current);
    f.addEventListener('focusin', begin);
    return () => { io.disconnect(); f.removeEventListener('focusin', begin); root.classList.remove('bs-asking'); };
  }, []);

  const clear = (k) => () => setProblem((p) => (p[k] ? { ...p, [k]: null } : p));
  const field = (k, ref, label, more) => (
    <div className="bs-optin-f">
      <label htmlFor={`bf-${k}`}>{label}</label>
      <input ref={ref} id={`bf-${k}`} required aria-invalid={problem[k] ? true : undefined} aria-describedby={`bf-${k}-e`} onInput={clear(k)} {...more} />
      <p id={`bf-${k}-e`} className="bs-optin-e" role="alert">{problem[k] || ''}</p>
    </div>
  );
  return (
    <form ref={form} className="bs-optin" noValidate aria-labelledby="bf-title">
      <p id="bf-title" className="bs-optin-t">{OPTIN.title(minutes)}</p>
      <div className="bs-optin-fs">
        {field('name', name, OPTIN.name, { type: 'text', autoComplete: 'name', autoCapitalize: 'words', maxLength: 60, enterKeyHint: 'next' })}
        {field('phone', phone, OPTIN.whatsapp, { type: 'tel', inputMode: 'tel', autoComplete: 'tel', maxLength: 25, enterKeyHint: 'go' })}
      </div>
      {/* A field no person can see or reach: only a machine fills it. */}
      <div className="bs-optin-x" aria-hidden="true"><input ref={trap} name="bf_trap" type="text" tabIndex={-1} autoComplete="off" /></div>
      <div ref={end}>
        <button type="submit" className="ch-btn bs-optin-b">{OPTIN.button}</button>
        <p className="bs-optin-n">{OPTIN.note} <a href="/privacy" target="_blank" rel="noopener noreferrer">{OPTIN.privacy}</a></p>
      </div>
    </form>
  );
};

export default BasicFilmOptin;
