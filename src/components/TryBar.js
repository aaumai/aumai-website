import React, { useEffect, useRef } from 'react';
import { TRY } from '../data/tryAumy';
import './TryBar.css';

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A9.9 9.9 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3.1.8.8-3-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2v-.5l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1c0 1.2.9 2.4 1 2.6s1.8 2.7 4.3 3.8c1.6.7 2.2.7 3 .6.5 0 1.4-.6 1.6-1.1.2-.6.2-1 .2-1.1l-.6-.8Z" />
  </svg>
);
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.3 1l-2.2 2.2Z" />
  </svg>
);

/**
 * The bar inside the fixed header, on every page that has it. It measures itself into --notice-h, and .App pads by that
 * much, so nothing hides under the taller header, also when the words wrap on a phone.
 */
const TryBar = () => {
  const box = useRef(null);
  useEffect(() => {
    const root = document.documentElement;
    const el = box.current;
    if (!el) return undefined;
    const apply = () => { if (el.offsetHeight) root.style.setProperty('--notice-h', `${el.offsetHeight}px`); };
    apply();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(apply) : null;
    if (ro) ro.observe(el);
    return () => { if (ro) ro.disconnect(); root.style.removeProperty('--notice-h'); };
  }, []);

  return (
    <div className="try-bar" ref={box} role="region" aria-label={TRY.title}>
      <p className="try-bar-words">
        <strong>{TRY.title}</strong>
        <span className="try-bar-long">{TRY.line}</span>
        <span className="try-bar-short">{TRY.short}</span>
      </p>
      <div className="try-bar-ways">
        <a className="try-bar-btn try-bar-wa" href={TRY.whatsapp.href} target="_blank" rel="noopener noreferrer" aria-label={`${TRY.whatsapp.label} ${TRY.whatsapp.number}`}>
          <WhatsAppIcon />{TRY.whatsapp.label}<span className="try-bar-no">{TRY.whatsapp.number}</span>
        </a>
        <a className="try-bar-btn try-bar-call" href={TRY.call.href} aria-label={`${TRY.call.label} ${TRY.call.number}`}>
          <PhoneIcon />{TRY.call.label}<span className="try-bar-no">{TRY.call.number}</span>
        </a>
      </div>
    </div>
  );
};

export default TryBar;
