import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BANNER, FOOTER_LINE, FORM, THANKS, CLINIC_TYPES, BANNER_KEY } from '../data/waitlist';
import WhatsAppNumberField from './WhatsAppNumberField';
import './SpecialtyWaitlist.css';

/**
 * Skin and Hair Clinics waitlist (owner 2026-12-01): a thin top banner above the navigation (closeable, remembered in
 * localStorage) and one quiet line above the footer, on every page. Both open the same small form, kept by
 * WaitlistProvider so nothing typed is lost when it is closed and opened again. Words: src/data/waitlist.js.
 *
 * The form's class is "wl-form", never "ch-audit-form" or "contact-form": BM's website tag counts those as a Lead,
 * and this is not a dental lead. The site backend forwards the entry to BM with no automatic messages.
 */

const API = `${process.env.REACT_APP_SITE_API || 'https://site-api.aumai.co.in'}/api/aumai/waitlist`;
const EMPTY = { name: '', whatsapp: '', whatsapp_country: 'IN', clinic_type: '', city: '', clinic: '' };

const WaitlistContext = createContext({ openWaitlist: () => {} });

export function WaitlistProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const opener = useRef(null);

  const openWaitlist = useCallback(() => {
    opener.current = typeof document !== 'undefined' ? document.activeElement : null;
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    const back = opener.current;
    if (back && typeof back.focus === 'function') setTimeout(() => back.focus(), 0);
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const sent = form;
    setSending(true);
    setError('');
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...sent, page: window.location.pathname }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.success) setDone(true);
      // A message from the server is written for the person; the form keeps what was typed.
      else setError(data.error || FORM.error);
    } catch {
      setError(FORM.error);
    } finally {
      setSending(false);
    }
  };

  const value = useMemo(() => ({ openWaitlist }), [openWaitlist]);
  return (
    <WaitlistContext.Provider value={value}>
      {children}
      {open && (
        <WaitlistDialog onClose={close}>
          {done ? (
            <div className="wl-thanks" role="status">
              <p>{THANKS}</p>
              <button type="button" className="wl-submit" onClick={close}>Close</button>
            </div>
          ) : (
            <form className="wl-form" onSubmit={submit} aria-describedby="wl-intro">
              <p id="wl-intro" className="wl-intro">{FORM.intro}</p>
              <label>
                Your name
                <input className="wl-input" type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} autoComplete="name" required />
              </label>
              <WhatsAppNumberField
                value={form.whatsapp}
                country={form.whatsapp_country}
                onNumber={(v) => setForm((f) => ({ ...f, whatsapp: v }))}
                onCountry={(v) => setForm((f) => ({ ...f, whatsapp_country: v }))}
                inputClassName="wl-input"
              />
              <label>
                Clinic type
                <select className="wl-input" value={form.clinic_type} onChange={(e) => setForm((f) => ({ ...f, clinic_type: e.target.value }))} required>
                  <option value="">Choose one</option>
                  {CLINIC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </label>
              <label>
                City
                <input className="wl-input" type="text" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} autoComplete="address-level2" required />
              </label>
              <label>
                <span>Clinic name <span className="wl-optional">(optional)</span></span>
                <input className="wl-input" type="text" value={form.clinic} onChange={(e) => setForm((f) => ({ ...f, clinic: e.target.value }))} autoComplete="organization" />
              </label>
              {error && <p className="wl-error" role="alert">{error}</p>}
              <button type="submit" className="wl-submit" disabled={sending}>{sending ? FORM.busy : FORM.submit}</button>
              <p className="wl-fineprint">{FORM.privacy}</p>
            </form>
          )}
        </WaitlistDialog>
      )}
    </WaitlistContext.Provider>
  );
}

/** The small modal: Esc or the backdrop closes it; focus starts on the first field and goes back to the opener. */
function WaitlistDialog({ onClose, children }) {
  const box = useRef(null);
  useEffect(() => {
    const first = box.current && (box.current.querySelector('input') || box.current.querySelector('button'));
    if (first) first.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [onClose]);
  return createPortal(
    <div className="wl-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="wl-dialog" role="dialog" aria-modal="true" aria-labelledby="wl-title" ref={box}>
        <div className="wl-dialog-head">
          <h2 id="wl-title">{FORM.title}</h2>
          <button type="button" className="wl-close" onClick={onClose} aria-label="Close"><span aria-hidden="true">×</span></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

const readClosed = () => {
  try { return window.localStorage.getItem(BANNER_KEY) === 'closed'; } catch { return false; }
};

/** The thin top banner, inside the fixed header above the navigation. */
export function WaitlistBanner() {
  const { openWaitlist } = useContext(WaitlistContext);
  const [closed, setClosed] = useState(readClosed);
  if (closed) return null;
  const close = () => {
    setClosed(true);
    try { window.localStorage.setItem(BANNER_KEY, 'closed'); } catch { /* private window: closes for this visit only */ }
  };
  return (
    <div className="wl-banner" role="note">
      <span className="wl-banner-text">
        {BANNER.text}{' '}
        <button type="button" className="wl-banner-link" onClick={openWaitlist}>{BANNER.link}</button>
      </span>
      <button type="button" className="wl-banner-close" onClick={close} aria-label="Close this notice">
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}

/** One quiet line just above the footer. */
export function WaitlistFooterLine() {
  const { openWaitlist } = useContext(WaitlistContext);
  return (
    <div className="wl-line">
      <p>
        {FOOTER_LINE.text}{' '}
        <button type="button" className="wl-line-link" onClick={openWaitlist}>{FOOTER_LINE.link}</button>{FOOTER_LINE.end}
      </p>
    </div>
  );
}
