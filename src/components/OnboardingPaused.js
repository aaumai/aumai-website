import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BANNER, CHAIRS, CLINIC_TYPE, FORM, PATH, THANKS, showsBanner, showsButton } from '../data/onboardingPaused';
import { trackFormEvent } from './Analytics';
import WhatsAppNumberField from './WhatsAppNumberField';
import WaitlistDialog, { WaitlistThanks, useWaitlistSend } from './WaitlistDialog';
import './OnboardingPaused.css';

/**
 * "New onboardings are paused" (owner, 29 Dec 2026): the banner on top of every page and the waitlist form its button opens.
 * The switch, the words and the pages without a banner: src/data/onboardingPaused.js. The same form is the page /waitlist.
 *
 * The banner stands in the page above the menu and scrolls away with it; the menu then stays on top as always. So it
 * covers nothing and the page does not move when it appears. It cannot be closed.
 *
 * No conversion event for Meta or Google: only our own page analytics counts the presses (form_open, submit_attempt and
 * submit_failed, all with the word "waitlist").
 */
const EMPTY = { name: '', whatsapp: '', whatsapp_country: 'IN', clinic: '', city: '', chairs: '' };

/** What was typed and where it stands, held outside the form so closing the window loses nothing. */
export function usePausedWaitlist() {
  const [form, setForm] = useState(EMPTY);
  const state = useWaitlistSend(FORM.error, {
    onTry: () => trackFormEvent('submit_attempt', 'waitlist'),
    onFail: () => trackFormEvent('submit_failed', 'waitlist'),
  });
  return { ...state, form, setForm };
}

export function PausedWaitlistForm({ list, onClose }) {
  const { form, setForm, sending, error, done, send } = list;
  if (done) return <WaitlistThanks text={THANKS} onClose={onClose} />;
  const set = (k) => (e) => { const { value } = e.target; setForm((f) => ({ ...f, [k]: value })); };
  const submit = (e) => { e.preventDefault(); send({ ...form, clinic_type: CLINIC_TYPE }); };
  return (
    <form className="wl-form op-form" onSubmit={submit} aria-label={FORM.title} aria-describedby="op-intro">
      <p id="op-intro" className="wl-intro">{FORM.intro}</p>
      <label>
        Your name
        <input className="wl-input" type="text" value={form.name} onChange={set('name')} autoComplete="name" minLength={2} maxLength={120} required />
      </label>
      <WhatsAppNumberField
        value={form.whatsapp}
        country={form.whatsapp_country}
        onNumber={(v) => setForm((f) => ({ ...f, whatsapp: v }))}
        onCountry={(v) => setForm((f) => ({ ...f, whatsapp_country: v }))}
        inputClassName="wl-input"
      />
      <label>
        Clinic name
        <input className="wl-input" type="text" value={form.clinic} onChange={set('clinic')} autoComplete="organization" maxLength={160} required />
      </label>
      <label>
        City
        <input className="wl-input" type="text" value={form.city} onChange={set('city')} autoComplete="address-level2" maxLength={80} required />
      </label>
      <label>
        {CHAIRS.label}
        <select className="wl-input" value={form.chairs} onChange={set('chairs')} required>
          <option value="">Choose one</option>
          {CHAIRS.options.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </label>
      {error && <p className="wl-error" role="alert">{error}</p>}
      <button type="submit" className="wl-submit" disabled={sending}>{sending ? FORM.busy : FORM.submit}</button>
      <p className="wl-fineprint">{FORM.privacy}</p>
    </form>
  );
}

function Banner({ button }) {
  const list = usePausedWaitlist();
  const [open, setOpen] = useState(false);
  const bar = useRef(null);
  const opener = useRef(null);
  const close = useCallback(() => {
    setOpen(false);
    setTimeout(() => { if (opener.current) opener.current.focus(); }, 0);
  }, []);
  // A real link to /waitlist: it works before this code has arrived, and opens a new tab when asked to.
  const openWindow = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    trackFormEvent('form_open', 'waitlist');
    setOpen(true);
  };

  // The phone menu is a sheet over the whole screen: it starts under whatever of the banner is still in view.
  useEffect(() => {
    const root = document.documentElement;
    let shown = null;
    const measure = () => {
      const h = bar.current ? Math.max(0, Math.round(bar.current.getBoundingClientRect().bottom)) : 0;
      if (h !== shown) { shown = h; root.style.setProperty('--notice-h', `${h}px`); }
    };
    measure();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(bar.current);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      root.style.removeProperty('--notice-h');
    };
  }, []);

  return (
    <div className="op-bar" role="region" aria-label="Notice" data-nosnippet="" ref={bar}>
      <p className="op-text">{BANNER.text}</p>
      {button && <a href={PATH} className="op-button" aria-haspopup="dialog" onClick={openWindow} ref={opener}>{BANNER.button}</a>}
      {open && (
        <WaitlistDialog title={FORM.title} onClose={close}>
          <PausedWaitlistForm list={list} onClose={close} />
        </WaitlistDialog>
      )}
    </div>
  );
}

/** For a page that knows its own address (/basic and /app are drawn without a router). */
export default function OnboardingPausedBanner({ path }) {
  return showsBanner(path) ? <Banner button={showsButton(path)} /> : null;
}

/** Above the site's header. The header is fixed to the top of the screen; under a banner it starts below it (.op-shell). */
export function PausedBannerOver({ children }) {
  const { pathname } = useLocation();
  if (!showsBanner(pathname)) return children;
  return (
    <>
      <OnboardingPausedBanner path={pathname} />
      <div className="op-shell">{children}</div>
    </>
  );
}
