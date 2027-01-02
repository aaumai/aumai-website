import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { setPageSeo } from '../utils/seo';
import { useBasicOffer } from '../components/BasicOffer';
import {
  inr, CALL, HERO, PER_MONTH, priceNote, extraLine, usageLine, dealLine, NOTES, FINAL, SEO, pricingFor,
} from '../data/pricing';
import './HomeClinic.css';
import './PricingPage.css';

/**
 * /pricing: Aumy's plans (owner 24 Dec 2026: "we should be transparent"). Every number and sentence lives in
 * src/data/pricing.js, shared with scripts/prerender.js and scripts/seo-files.js. Edit it there, never here.
 */
const Check = () => (
  <svg className="pr-check" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
    <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PricingPage = () => {
  // Basic's price and its free first month as Aumy gives them now, the same answer /basic and the sign-up go by.
  const { PLANS, FAQS, description } = pricingFor(useBasicOffer());
  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    setPageSeo({ title: SEO.title, description, canonical: 'https://aumai.co.in/pricing' });
  }, [description]);

  return (
    <div className="ch-home pr">
      <section className="pr-hero">
        <div className="ch-container ch-narrow pr-center">
          <span className="ch-eyebrow">{HERO.eyebrow}</span>
          <h1 className="pr-title">{HERO.title}</h1>
          <p className="pr-sub">{HERO.sub}</p>
        </div>
      </section>

      <section className="pr-section">
        <div className="ch-container">
          <div className="pr-plans">
            {PLANS.map((p) => (
              <article key={p.id} id={p.id} className={`pr-plan${p.featured ? ' pr-plan-featured' : ''}${p.wide ? ' pr-plan-wide' : ''}`} aria-labelledby={`plan-${p.id}`}>
                {p.badge && <p className="pr-badge">{p.badge}</p>}
                <div className="pr-plan-top">
                <h2 id={`plan-${p.id}`} className="pr-plan-name">{p.name}</h2>
                <p className="pr-plan-who">{p.who}</p>
                <p className="pr-price">{inr(p.monthly)}<span className="pr-per">{PER_MONTH}</span></p>
                <p className="pr-gst">{priceNote(p)}</p>
                <p className="pr-plan-line">{p.line}</p>
                </div>
                <ul className="pr-list">
                  {p.includes.map((item) => <li key={item}><Check /><span>{item}</span></li>)}
                </ul>
                <div className="pr-usage">
                  <p>{usageLine(p)}</p>
                  {dealLine(p) && <p className="pr-deal">{dealLine(p)}</p>}
                  {extraLine(p) && <p>{extraLine(p)}</p>}
                  {p.small && <p>{p.small}</p>}
                  {p.start && (
                    <>
                      {p.offer && <><p className="pr-start-line">{p.offer.title}</p>{p.offer.by && <p><strong>{p.offer.by}</strong></p>}<p>{p.offer.text}</p></>}
                      {p.start.line && <p className="pr-start-line">{p.start.line}</p>}
                      {/* A full page load on purpose: /app sends a phone to its store before anything is drawn. */}
                      <a href={p.start.to} className="ch-btn ch-btn-primary pr-plan-btn">{p.start.label}</a>
                      {p.details && <a href={p.details.to} className="ch-btn ch-btn-ghost pr-ghost pr-plan-btn pr-details-btn" aria-label={`${p.details.label} of ${p.name}, with the film`}>{p.details.label}</a>}
                      <Link to={CALL.to} className="pr-call-link" aria-label={`${CALL.label} about ${p.name}`}>{CALL.label}</Link>
                      <div className="pr-setup">
                        <p><strong>{p.setup.none}</strong> {p.setup.paper}</p>
                        <p>{p.setup.move} <a href={p.setup.tel}>{p.setup.call}</a>.</p>
                        <p>{p.setupCall.line}</p>
                        <p><a className="pr-setup-call" href={p.setupCall.url} target="_blank" rel="noopener noreferrer">{p.setupCall.text}</a></p>
                      </div>
                    </>
                  )}
                  {!p.start && (
                    <>
                      <Link to={CALL.to} className={`ch-btn pr-plan-btn ${p.featured ? 'ch-btn-primary' : 'ch-btn-ghost pr-ghost'}`} aria-label={`${CALL.label} about ${p.name}`}>{CALL.label}</Link>
                      {p.details && <a href={p.details.to} className="ch-btn ch-btn-ghost pr-ghost pr-plan-btn pr-details-btn" aria-label={`${p.details.label} of ${p.name}, with the film`}>{p.details.label}</a>}
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="pr-notes">
            {NOTES.map((n) => (
              <div key={n.title} className="pr-note">
                <h3>{n.title}</h3>
                <p>{n.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pr-section pr-faq">
        <div className="ch-container ch-narrow">
          <h2 className="ch-h2 pr-center">Questions clinics ask</h2>
          <div className="ch-faq">
            {FAQS.map((f) => (
              <details key={f.q} className="ch-faq-item">
                <summary>{f.q}</summary>
                <p>{f.a}{f.link && <> <Link to={f.link.to}>{f.link.label}</Link>.</>}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pr-section pr-final">
        <div className="ch-container ch-narrow pr-center">
          <h2 className="ch-h2">{FINAL.title}</h2>
          <p className="pr-sub">{FINAL.sub}</p>
          <div className="pr-ctas"><Link to={CALL.to} className="ch-btn ch-btn-primary">{CALL.label}</Link></div>
        </div>
      </section>
    </div>
  );
};

export default PricingPage;
