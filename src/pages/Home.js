import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { setPageSeo } from '../utils/seo';
import ClinicsServed from '../components/ClinicsServed';
import VslFilm from '../components/VslFilm';
import DrPriyankaFilm from '../components/DrPriyankaFilm';
import { GOOGLE_REVIEWS_URL } from '../data/googleReviews';
import { CLIENT_MONTAGE_FILM, DR_PRIYANKA_STERLING_FILM,DR_RAJESH_FILM, DR_TARUN_INDU_FILM, DR_JUGAL_FILM, DR_ARUNACHALAM_FILM, DR_RONAK_FILM, HERO, FOLLOW_UPS, PROOF, POOLED_PROOF, FIT, OFFER_STACK, FAQ, FINAL, SEO } from '../data/homeOneProduct';
import './HomeClinic.css';
import './HomeOneProduct.css';

// Home: Aumy as ONE product (owner 2026-11-02: "very very clear"). In five seconds a clinic owner reads what
// Aumy is, who it is for, what it does for them, and the one next step. Every word: src/data/homeOneProduct.js,
// mirrored in scripts/prerender.js (slug ''). The previous home (4C framework, strategies, KPIs, FAQ,
// masterclass band, module links) is in git history before this commit; its pages stay live and in the footer.

const Check = () => (
  <svg className="op-check" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
    <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Home = () => {
  useEffect(() => {
    setPageSeo({
      // Same strings in scripts/prerender.js (slug '') and public/index.html.
      title: SEO.title,
      description: SEO.description,
      canonical: 'https://aumai.co.in/',
      image: `https://aumai.co.in${SEO.shareImage}`,
    });
  }, []);

  return (
    <div className="ch-home ho op">
      {/* 1. HERO (owner 2026-12-02): "Automate your clinic operations.", the sub-line, ONE "What Aumy does" block in four
          short lines, one call to action (the call with Jayesh, no length). The 28 Nov three-step hero is in git history.
          Under 1024px (owner 1 Dec): words, film, the four lines, button. From 1024px: words, lines, button left (~40%); the film fills the right (~60%).
          Since 2026-12-01 (owner) the hero film is the Aumy sales video (VSL, Hinglish | English, src/components/VslFilm.js);
          Dr Priyanka's Sterling film moved one section down (1a below). */}
      <section className="ch-hero lux-hero hero3">
        <div className="ch-container hero3-grid">
          <div className="ch-hero-text hero3-top">
            <span className="ch-eyebrow">{HERO.eyebrow}</span>
            <h1 className="ch-hero-title">{HERO.title}</h1>
            <p className="ch-hero-sub">{HERO.sub}</p>
          </div>
          <div className="hero3-anim hero3-vsl">
            <VslFilm />
          </div>
          <div className="hero3-cards hero3-does">
            <h2 className="hero3-does-title">{HERO.doesTitle}</h2>
            <ul>
              {HERO.does.map((t) => (
                <li key={t}><Check /><span>{t}</span></li>
              ))}
            </ul>
          </div>
          <div className="hero3-cta">
            <div className="ch-hero-cta">
              <Link to={HERO.cta.to} className="ch-btn ch-btn-primary">{HERO.cta.label}</Link>
            </div>
            {/* 3 Dec 2026 (owner): the go-live guarantee, then the 5-a-month line. Its terms are in "The offer" below. */}
            <p className="ch-hero-trust op-hero-guarantee"><strong>{HERO.guarantee}</strong> {HERO.ctaNote}</p>
          </div>
        </div>
      </section>

      {/* UNDER THE HERO: SEE WHAT OUR CLIENTS SAY ABOUT AUMY (owner 2026-12-01): the 54-s client montage, 16:9, in the VSL's player.
          The overview first; the single "Hear it from ..." films follow. Words: homeOneProduct.js (CLIENT_MONTAGE_FILM). */}
      <section className="ch-section op-clients" id="clients" aria-labelledby="op-clients-title">
        <div className="ch-container op-clients-inner">
          <span className="ch-eyebrow">{CLIENT_MONTAGE_FILM.eyebrow}</span>
          <h2 id="op-clients-title" className="ch-h2">{CLIENT_MONTAGE_FILM.title}</h2>
          <div className="op-clients-film">
            <VslFilm film={CLIENT_MONTAGE_FILM} />
          </div>
          <p className="op-clients-lead">{CLIENT_MONTAGE_FILM.clinicsLead}</p>
          <ul className="op-clients-list">
            {CLIENT_MONTAGE_FILM.clinics.map((c) => <li key={c}>{c}</li>)}
          </ul>
          <div className="op-film-cta">
            <Link to={CLIENT_MONTAGE_FILM.cta.to} className="ch-btn ch-btn-primary">{CLIENT_MONTAGE_FILM.cta.label}</Link>
          </div>
        </div>
      </section>

      {/* 1a. HEAR IT FROM DR PRIYANKA, her Sterling film (in the hero until 2026-12-01, owner: "dr priyankas testimonial
          shifts 1 row down"). Words: homeOneProduct.js (DR_PRIYANKA_STERLING_FILM). */}
      <DrPriyankaFilm film={DR_PRIYANKA_STERLING_FILM} />

      {/* 1b. HEAR IT FROM DR PRIYANKA (owner 2026-11-28, "Section under the hero"): one film, English | हिंदी,
          loads only on tap. Words: src/data/homeOneProduct.js (DR_PRIYANKA_FILM). */}
      <DrPriyankaFilm />

      {/* 1c. HEAR IT FROM DR RAJESH (owner 2026-11-29): the same film section. Words: homeOneProduct.js (DR_RAJESH_FILM). */}
      <DrPriyankaFilm film={DR_RAJESH_FILM} />

      {/* 1d. HEAR IT FROM DR TARUN AND INDU (owner 2026-11-29). Words: homeOneProduct.js (DR_TARUN_INDU_FILM). */}
      <DrPriyankaFilm film={DR_TARUN_INDU_FILM} />

      {/* 1e. HEAR IT FROM DR JUGAL PATEL (owner 2026-11-30). Words: homeOneProduct.js (DR_JUGAL_FILM). */}
      <DrPriyankaFilm film={DR_JUGAL_FILM} />

      {/* 1f. DR ARUNACHALAM + 1g. DR RONAK OSWAL (owner 2026-11-30). Words: homeOneProduct.js. */}
      <DrPriyankaFilm film={DR_ARUNACHALAM_FILM} />
      <DrPriyankaFilm film={DR_RONAK_FILM} />

      {/* "How it works" (the HeroStory animation) was removed on 2026-11-29 (owner). It is in git history. */}

      {/* Dental clinics Aumy serves (consented clinics only): src/data/clinicsServed.js */}
      <ClinicsServed />

      {/* "Your clinic, handled." (scroll story) and "Aumy is one product. It does four things." were removed on
          2026-11-28 (owner-approved consistency pass): the hero told the three steps until 2026-12-02. Both are in git history. */}

      {/* 3. EVERY FOLLOW-UP, DONE FOR YOU (mirrors the ad) */}
      <section className="ch-section ch-tint" id="follow-ups" aria-labelledby="op-fu-title">
        <div className="ch-container ch-narrow">
          <h2 id="op-fu-title" className="ch-h2 op-center">
            {FOLLOW_UPS.title} <em>{FOLLOW_UPS.titleB}</em>
          </h2>
          <p className="ch-lead op-center">{FOLLOW_UPS.lead}</p>
          <ul className="op-fu">
            {FOLLOW_UPS.rows.map(([when, done]) => (
              <li key={when}>
                <span className="op-fu-when">{when}</span>
                <span className="op-fu-done"><Check />{done}</span>
              </li>
            ))}
            <li className="op-fu-closer">
              <span className="op-fu-when">{FOLLOW_UPS.closer[0]}</span>
              <span className="op-fu-done"><Check />{FOLLOW_UPS.closer[1]}</span>
            </li>
          </ul>
          <p className="op-fu-note">{FOLLOW_UPS.note}</p>
          <p className="op-fu-campaigns">{FOLLOW_UPS.campaigns}</p>
        </div>
      </section>

      {/* 4. PROOF: Dr Priyanka's words and Sterling's measured number. id kept: /revenue-generator links here. */}
      <section className="ch-section" id="google-reviews" aria-label={PROOF.eyebrow}>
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
          <a className="op-reviews-link" href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer">
            {PROOF.reviewsLink} →
          </a>
        </div>
      </section>

      {/* 4b. POOLED PROOF (owner 2026-11-13): approved wording only, src/data/proof.js */}
      <section className="ch-section op-pooled-section" id="proof" aria-labelledby="op-pooled-title">
        <div className="ch-container ch-narrow">
          <p className="op-center"><span className="ch-eyebrow">{POOLED_PROOF.eyebrow}</span></p>
          <h2 id="op-pooled-title" className="ch-h2 op-center">{POOLED_PROOF.title}</h2>
          <ul className="op-pooled">
            {POOLED_PROOF.items.map((t) => <li key={t}><Check /><span>{t}</span></li>)}
          </ul>
          <p className="op-pooled-window">{POOLED_PROOF.window}</p>
        </div>
      </section>

      {/* 5. WHO IT IS FOR */}
      <section className="ch-section ch-tint op-fit" aria-labelledby="op-fit-title">
        <div className="ch-container ch-narrow op-center">
          <h2 id="op-fit-title" className="ch-h2">{FIT.title}</h2>
          <p className="ch-lead">{FIT.body}</p>
        </div>
      </section>

      {/* 5b. THE OFFER (owner 2026-12-03, the Grand Slam offer; replaces "Switching to Aumy", in git history): what you
          get, what is included, the go-live guarantee with its terms, the proof, why now, and where the price is given.
          Words: src/data/offer.js via homeOneProduct.js (OFFER_STACK). */}
      <section className="ch-section" id="offer" aria-labelledby="op-offer-title">
        <div className="ch-container ch-narrow">
          <p className="op-center"><span className="ch-eyebrow">{OFFER_STACK.eyebrow}</span></p>
          <h2 id="op-offer-title" className="ch-h2 op-center">{OFFER_STACK.title}</h2>
          <h3 className="op-offer-sub">{OFFER_STACK.getTitle}</h3>
          <ul className="op-pooled op-offer-list">
            {OFFER_STACK.get.map((t) => <li key={t}><Check /><span>{t}</span></li>)}
          </ul>
          <h3 className="op-offer-sub">{OFFER_STACK.includedTitle}</h3>
          <ul className="op-pooled op-offer-list">
            {OFFER_STACK.included.map((t) => <li key={t}><Check /><span>{t}</span></li>)}
          </ul>
          <div className="op-offer-guarantee">
            <p className="op-offer-guarantee-title">{OFFER_STACK.guarantee.short}</p>
            <p className="op-offer-guarantee-terms">{OFFER_STACK.guarantee.terms}</p>
          </div>
          <p className="op-offer-proof">{OFFER_STACK.proof}</p>
          <p className="op-handled-more">{OFFER_STACK.scarcity} {OFFER_STACK.price}</p>
          <div className="ch-hero-cta ch-center-cta op-offer-cta">
            <Link to={OFFER_STACK.cta.to} className="ch-btn ch-btn-primary">{OFFER_STACK.cta.label}</Link>
          </div>
        </div>
      </section>

      {/* 5c. QUESTIONS (owner 2026-11-13): the search questions, shown here and in the FAQPage JSON-LD,
          plus the links to the practice-management page and the AI receptionist page. */}
      <section className="ch-section ch-tint" id="questions" aria-labelledby="op-faq-title">
        <div className="ch-container ch-narrow">
          <h2 id="op-faq-title" className="ch-h2 op-center">{FAQ.title}</h2>
          <div className="op-faq">
            {FAQ.items.map((f) => (
              <div key={f.q} className="op-faq-item">
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
          <p className="op-handled-more op-faq-links">
            {FAQ.links.map((l, i) => (
              <React.Fragment key={l.to}>
                {i > 0 && ' · '}
                <Link to={l.to}>{l.label} →</Link>
              </React.Fragment>
            ))}
          </p>
        </div>
      </section>

      {/* 6. ONE CLOSING CALL TO ACTION: the headline again and the call with Jayesh (owner 2026-11-28) */}
      <section className="ch-offer" id="book-a-call">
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

export default Home;
