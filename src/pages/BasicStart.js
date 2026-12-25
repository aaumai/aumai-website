import React, { useEffect, useRef, useState } from 'react';
import { setPageSeo } from '../utils/seo';
import { StoreBadge } from '../components/AppDownload';
import BasicPlaceForm from '../components/BasicPlaceForm';
import { useBasicPlaces, PlacesCounter } from '../components/BasicPlaces';
import { PLANS, inr, PER_MONTH, GST_NOTE, CALL, SETUP } from '../data/pricing';
import {
  SIGNUP_OPEN, APP_STORE_LIVE, SHOW_PRICE, SIGNUP_URL, HERO, OFFER_ON, OFFER, PLACE, OUTCOMES, STEPS, GROW, APP, FIT, FINAL, SEO,
} from '../data/basicStart';
import './HomeClinic.css';
import './BasicStart.css';

/**
 * /basic: ad landing page for one and two chair clinics (words and switches: src/data/basicStart.js). Its own page with
 * no menu, so there is one thing to do. The button carries everything that is on this page's address (the ad's click id
 * and utm tags) to the sign-up, which is how a payment is matched back to the ad.
 */
const BASIC = PLANS.find((p) => p.id === 'basic');

function withAdTags(url) {
  if (typeof window === 'undefined') return url;
  const u = new URL(url, window.location.origin);
  new URLSearchParams(window.location.search).forEach((v, k) => { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
  return u.toString();
}

const BasicStart = () => {
  const plain = SIGNUP_OPEN ? SIGNUP_URL : '#place';
  const [href, setHref] = useState(plain);
  useEffect(() => {
    // Opened from an ad the page is already on screen before this code arrives: never pull a reader back to the top.
    const root = document.getElementById('root');
    if (root && root.dataset.static) delete root.dataset.static; else window.scrollTo(0, 0);
    setPageSeo({ title: SEO.title, description: SEO.description, canonical: 'https://aumai.co.in/basic' });
    setHref(SIGNUP_OPEN ? withAdTags(plain) : plain);
  }, [plain]);

  // Phone: the button at the foot of the screen appears only once the first one has scrolled away.
  const heroRef = useRef(null);
  const [stick, setStick] = useState(false);
  useEffect(() => {
    if (!heroRef.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setStick(!e.isIntersecting));
    io.observe(heroRef.current);
    return () => io.disconnect();
  }, []);

  const offer = SHOW_PRICE && OFFER_ON;
  const { places, refresh } = useBasicPlaces();
  const full = offer && Boolean(places) && places.left === 0;
  const closedCta = full ? PLACE.fullSubmit : HERO.ctaClosed;
  const start = (
    <a href={href} className="ch-btn bs-cta">{SIGNUP_OPEN ? HERO.cta : closedCta}</a>
  );
  let price = <p className="bs-price"><a href="/pricing#basic">{HERO.price}</a></p>;
  if (offer) price = <p className="bs-price"><strong>First {OFFER.places} clinics: {inr(OFFER.first)}</strong> {OFFER.line}. {GST_NOTE}.</p>;
  else if (SHOW_PRICE) price = <p className="bs-price">{inr(BASIC.monthly)} {PER_MONTH} {GST_NOTE}</p>;

  return (
    <div className="ch-home bs">
      <header className="bs-top">
        <img src="/aumy-waves-lockup-dark.png" alt="Aumy" width="132" height="40" />
      </header>

      <section className="bs-hero">
        <div className="bs-wrap">
          <p className="bs-eyebrow">{HERO.eyebrow}</p>
          <h1>{HERO.title}</h1>
          <p className="bs-sub">{HERO.sub}</p>
          <div ref={heroRef}>{start}</div>
          {offer && <PlacesCounter places={places} />}
          {price}
          {SIGNUP_OPEN && <p className="bs-appnote">{HERO.appNote}</p>}
        </div>
      </section>

      {offer && (
        <section className="bs-offer">
          <div className="bs-wrap">
            <h2>{OFFER.title}</h2>
            <div className="bs-prices">
              <p><strong>{inr(OFFER.first)}</strong><span>{OFFER.line}</span></p>
            </div>
            {full
              ? <><p className="bs-left">{OFFER.full}</p><p>{OFFER.fullLine}</p></>
              : <p className="bs-left">{places ? `${places.taken} of ${places.total} places are taken. Only ${places.left} left.` : `${OFFER.reserved} places are already taken.`}</p>}
            <p>{OFFER.demand}</p>
            <p className="bs-after">{OFFER.after} {inr(BASIC.monthly)} {PER_MONTH}.</p>
            <p className="bs-gst">{OFFER.gst}</p>
            <p className="bs-after">{SETUP.none}</p>
            <p className="bs-gst">{SETUP.paper}</p>
            <p className="bs-gst">{SETUP.move} <a href={SETUP.tel}>{SETUP.call}</a>.</p>
          </div>
        </section>
      )}

      {!SIGNUP_OPEN && <BasicPlaceForm full={full} onSaved={refresh} />}

      <section className="bs-section">
        <ul className="bs-wrap bs-outcomes">
          {OUTCOMES.map((o) => (
            <li key={o.title}><h2>{o.title}</h2><p>{o.text}</p></li>
          ))}
        </ul>
      </section>

      <section className="bs-section bs-tint">
        <div className="bs-wrap">
          <h2 className="bs-h">{STEPS.title}</h2>
          <ol className="bs-steps">
            {STEPS.items.map((s) => (
              <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bs-section">
        <div className="bs-wrap">
          <h2 className="bs-h">{GROW.title}</h2>
          <p className="bs-growlead">{GROW.lead}</p>
          <div className="bs-grow">
            <div className="bs-now">
              <p className="bs-tag">{GROW.now.label}</p>
              <h3>{GROW.now.name}</h3>
              <p>{GROW.now.text}</p>
            </div>
            <div className="bs-next">
              <p className="bs-tag">{GROW.next.label}</p>
              <h3>{GROW.next.name}</h3>
              <p>{GROW.next.intro}</p>
              <ul>{GROW.next.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </div>
          </div>
          <p className="bs-growfoot">{GROW.foot}</p>
        </div>
      </section>

      <section className="bs-section bs-tint">
        <div className="bs-wrap bs-two">
          <div>
            <h2 className="bs-h">{APP.title}</h2>
            <p>{APP.text}</p>
            {SIGNUP_OPEN && (
              <div className="bs-badges">
                <StoreBadge store="android" />
                {APP_STORE_LIVE && <StoreBadge store="ios" />}
              </div>
            )}
            {SIGNUP_OPEN && !APP_STORE_LIVE && <p className="bs-small">{APP.iosSoon}</p>}
          </div>
          <div>
            <h2 className="bs-h">{FIT.title}</h2>
            <p>{FIT.text} <a href={CALL.to}>{FIT.link}</a>.</p>
          </div>
        </div>
      </section>

      <section className="bs-final">
        <div className="bs-wrap">
          <h2>{FINAL.title}</h2>
          {start}
        </div>
      </section>

      <footer className="bs-foot">
        <a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refund">Cancellation and refunds</a>
        <span>AUM AI</span>
      </footer>

      <div className={`bs-stick${stick ? ' on' : ''}`}>{start}</div>
    </div>
  );
};

export default BasicStart;
