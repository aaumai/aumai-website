import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { FOOTER_LINE, FORM, THANKS, CLINIC_TYPES } from '../data/waitlist';
import WhatsAppNumberField from './WhatsAppNumberField';
import WaitlistDialog, { WaitlistThanks, useWaitlistSend } from './WaitlistDialog';

/**
 * Skin and Hair Clinics waitlist (owner 2026-12-01): one quiet line above the footer, on every page, that opens a small
 * form. Its thin banner on top of every page was removed for good on 29 Dec 2026 (owner: "remove the skin and hair clinics
 * banner"). The form is kept by WaitlistProvider so nothing typed is lost when it is closed and opened again. Words:
 * src/data/waitlist.js.
 *
 * The site backend forwards the entry to BM with no automatic messages.
 */
const EMPTY = { name: '', whatsapp: '', whatsapp_country: 'IN', clinic_type: '', city: '', clinic: '' };

const WaitlistContext = createContext({ openWaitlist: () => {} });

export function WaitlistProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const { sending, error, done, send } = useWaitlistSend(FORM.error);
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

  const submit = (e) => { e.preventDefault(); send(form); };

  const value = useMemo(() => ({ openWaitlist }), [openWaitlist]);
  return (
    <WaitlistContext.Provider value={value}>
      {children}
      {open && (
        <WaitlistDialog title={FORM.title} onClose={close}>
          {done ? <WaitlistThanks text={THANKS} onClose={close} /> : (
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
