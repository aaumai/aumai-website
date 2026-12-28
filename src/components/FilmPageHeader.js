import React, { useEffect, useState } from 'react';
import { NAV_ITEMS, LOGIN } from '../data/siteMenu';
import './Header.css';

/**
 * The site's menu on a film page (owner, 28 Dec 2026: "our vsl pages should have the same menu that our website has so people
 * can browse around as needed"). The same logo, links, Log in and look as src/components/Header.js, from the same list
 * (src/data/siteMenu.js). Three differences on purpose:
 *   - the button is the page's own next step (`cta`), not the call with Jayesh: on /basic a one or two chair clinic
 *     downloads Aumy (owner, the same day: a clinic that is not for the call goes to Aumy Basic, "instead of my call page");
 *   - the links are plain ones, so the next page loads whole. A film page arrives as a finished page with only its own styles
 *     (scripts/staticPage.js), and is drawn there without a router;
 *   - no notice bar above it.
 */
const FilmPageHeader = ({ cta }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The phone menu covers the screen: the page behind it does not scroll, and Escape closes it.
  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open]);

  const go = (e) => { setOpen(false); if (cta.onClick) cta.onClick(e); };

  return (
    <header className={`header film-header${scrolled ? ' scrolled' : ''}`}>
      <div className="container header-container">
        <div className="header-content">
          <div className="logo">
            <a href="/"><img src="/aumy-waves-lockup-light.png" alt="Aumy by AUM AI — home" className="logo-image" width="147" height="48" /></a>
          </div>
          <nav id="site-nav" aria-label="Main" className={`nav${open ? ' nav-open' : ''}`}>
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.path} className="nav-item"><a href={item.path} className="nav-link">{item.label}</a></li>
              ))}
            </ul>
            <div className="nav-cta">
              <a href={LOGIN.href} className="nav-login">{LOGIN.label}</a>
              <a href={cta.href} className="btn btn-primary" onClick={go}>{cta.label}</a>
            </div>
          </nav>
          <button
            type="button"
            className={`mobile-menu-toggle${open ? ' active' : ''}`}
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            aria-controls="site-nav"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default FilmPageHeader;
