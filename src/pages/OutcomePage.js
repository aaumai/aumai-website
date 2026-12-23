import React, { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { setPageSeo } from '../utils/seo';
import { OUTCOME_PAGES, OLD_MODULE_SLUGS, outcomePageFor } from '../data/outcomePages';
import { OFFER } from '../data/offer';
import { HERO, PROOF, POOLED_PROOF, FINAL, SEO } from '../data/homeOneProduct';
import './HomeClinic.css';
import './HomeOneProduct.css';
import '../components/OutcomeBlock.css';

/**
 * An outcome page (owner 2026-12-03: no feature lists anywhere on the site, "for that they call us"). The page's search
 * phrase, what Aumy is (the canonical sub-line, 23 Dec 2026), the proof and the call with Jayesh. Nothing about how Aumy does it.
 * Words: src/data/outcomePages.js + src/data/offer.js; scripts/prerender.js writes the same words for crawlers.
 */
const Check = () => (
  <svg className="op-check" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
    <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const OutcomePage = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = outcomePageFor(path);

  useEffect(() => {
    if (!page) return;
    setPageSeo({
      title: page.seoTitle,
      description: page.description,
      canonical: `https://aumai.co.in${page.path}`,
      image: `https://aumai.co.in${SEO.shareImage}`,
    });
  }, [page]);

  if (!page) {
    // An old module address, or a module that no longer has its own page.
    const m = path.match(/^\/modules\/(.+)$/);
    const to = m && OLD_MODULE_SLUGS[m[1]] ? `/modules/${OLD_MODULE_SLUGS[m[1]]}` : (OUTCOME_PAGES[0] ? OUTCOME_PAGES[0].path : '/');
    return <Navigate to={to} replace />;
  }

  return (
    <div className="ch-home ho op">
      <section className="ch-hero">
        <div className="ch-container ch-narrow ch-center">
          <span className="ch-eyebrow">{page.topic}</span>
          <h1 className="ch-hero-title">{OFFER.headline}</h1>
          {/* 20 Dec 2026 (owner): the sub-heading under "Stress-free dentistry.", as on the home page. */}
          <p className="outcome-subhead">{OFFER.subhead}</p>
          {/* 23 Dec 2026 (owner, the canonical block): what Aumy is, the home hero's sub-line (was the outcome line). */}
          <p className="ch-hero-sub outcome-line-hero" style={{ marginLeft: 'auto', marginRight: 'auto' }}>{OFFER.sub}</p>
          {page.extra && <p className="ch-lead" style={{ marginLeft: 'auto', marginRight: 'auto' }}>{page.extra}</p>}
          <div className="ch-hero-cta ch-center-cta">
            <Link to={HERO.cta.to} className="ch-btn ch-btn-primary">{HERO.cta.label}</Link>
          </div>
          <p className="ch-hero-trust"><strong>{OFFER.guarantee.short}</strong> {OFFER.scarcity}</p>
        </div>
      </section>

      <section className="ch-section ch-tint" aria-label={PROOF.eyebrow}>
        <div className="ch-container ch-narrow op-proof">
          <span className="ch-eyebrow">{PROOF.eyebrow}</span>
          <figure className="op-quote">
            <blockquote>“{PROOF.quote}”</blockquote>
            <figcaption><strong>{PROOF.who}</strong> · {PROOF.where}</figcaption>
          </figure>
          <div className="op-stat">
            <strong>{PROOF.statN}</strong>
            <span>{PROOF.statT}</span>
            {PROOF.statS && <small>{PROOF.statS}</small>}
          </div>
          <p className="op-offer-proof">{OFFER.proof}</p>
        </div>
      </section>

      <section className="ch-section op-pooled-section" aria-labelledby="oc-pooled-title">
        <div className="ch-container ch-narrow">
          <p className="op-center"><span className="ch-eyebrow">{POOLED_PROOF.eyebrow}</span></p>
          <h2 id="oc-pooled-title" className="ch-h2 op-center">{POOLED_PROOF.title}</h2>
          <ul className="op-pooled">
            {POOLED_PROOF.items.map((t) => <li key={t}><Check /><span>{t}</span></li>)}
          </ul>
          <p className="op-pooled-window">{POOLED_PROOF.window}</p>
        </div>
      </section>

      <section className="ch-offer">
        <div className="ch-container ch-center">
          <h2 className="ch-offer-title">{FINAL.title}</h2>
          <p className="ch-offer-sub">{FINAL.sub}</p>
          <div className="ch-hero-cta ch-center-cta">
            <Link to={FINAL.cta.to} className="ch-btn ch-btn-primary">{FINAL.cta.label}</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OutcomePage;
