import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './SpecialtyWaitlist.css';

/**
 * What the site's two waitlists share: the small window, the sending and the thank-you. Used by the Skin and Hair Clinics
 * line above the footer (SpecialtyWaitlist.js) and by the "onboardings are paused" banner and page (OnboardingPaused.js).
 *
 * Both forms have the class "wl-form", never "ch-audit-form" or "contact-form": BM's website tag counts those two as a Lead,
 * and joining a waitlist is not one. Our number is plain text in them, never a wa.me link, for the same reason.
 */
const API = `${process.env.REACT_APP_SITE_API || 'https://site-api.aumai.co.in'}/api/aumai/waitlist`;

/**
 * Sends one entry. A second press while one is on its way sends nothing. What was typed stays with the caller, so a failed
 * try loses nothing; `error` is the server's own words for the person when it gave any, else `genericError`.
 */
export function useWaitlistSend(genericError, { onTry, onFail } = {}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const busy = useRef(false);

  const send = async (entry) => {
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    setError('');
    if (onTry) onTry();
    let problem = '';
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...entry, page: window.location.pathname }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.success) { problem = data.error || genericError; if (onFail) onFail('server'); }
    } catch (e) {
      problem = genericError;
      if (onFail) onFail('network');
    }
    busy.current = false;
    setSending(false);
    if (problem) setError(problem); else setDone(true);
  };

  return { sending, error, done, send };
}

/** After joining. The keyboard and a screen reader land on it: the button that was pressed is gone. */
export function WaitlistThanks({ text, onClose }) {
  const box = useRef(null);
  useEffect(() => { if (box.current) box.current.focus(); }, []);
  return (
    <div className="wl-thanks" role="status" tabIndex={-1} ref={box}>
      <p>{text}</p>
      {onClose && <button type="button" className="wl-submit" onClick={onClose}>Close</button>}
    </div>
  );
}

/** The small modal: Esc or the backdrop closes it; focus starts on the first field, stays inside, and goes back to the opener. */
export default function WaitlistDialog({ title, onClose, children }) {
  const box = useRef(null);
  useEffect(() => {
    const first = box.current && (box.current.querySelector('input') || box.current.querySelector('button'));
    if (first) first.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !box.current) return;
      const stops = [...box.current.querySelectorAll('button, input, select, a[href]')].filter((el) => !el.disabled);
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      const outside = !box.current.contains(at);
      if (e.shiftKey ? (outside || at === stops[0]) : (outside || at === last)) {
        e.preventDefault();
        (e.shiftKey ? last : stops[0]).focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [onClose]);
  return createPortal(
    <div className="wl-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="wl-dialog" role="dialog" aria-modal="true" aria-labelledby="wl-title" ref={box}>
        <div className="wl-dialog-head">
          <h2 id="wl-title">{title}</h2>
          <button type="button" className="wl-close" onClick={onClose} aria-label="Close"><span aria-hidden="true">×</span></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
