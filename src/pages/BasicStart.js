import React, { useEffect, useRef, useState } from 'react';
import { setPageSeo } from '../utils/seo';
import FilmPageHeader from '../components/FilmPageHeader';
import OnboardingPausedBanner from '../components/OnboardingPaused';
import BasicFilm from '../components/BasicFilm';
import BasicPlaceForm from '../components/BasicPlaceForm';
import { useBasicOffer } from '../components/BasicOffer';
import { INDIA_WHATSAPP } from '../config/contact';
import { PLANS, inr, PER_MONTH, GST_NOTE, CALL, SETUP } from '../data/pricing';
import {
  SIGNUP_OPEN, IOS_NEEDS_REOPEN, SHOW_PRICE, STORE_TAPS, HERO, START, GET, KNOW, OFFER_ON, OFFER, VSL, VSL_FREE, freeWords, PLACE, STEPS, GROW, APP, FIT, FINAL, SEO,
} from '../data/basicStart';
import { FIRST_ROUTE, playUrl, startRoute, webSignupUrl } from '../lib/basicStartRoute';
import { newTapId, tellStoreTap } from '../lib/basicStoreTap';
import { keepAdTags } from '../lib/keepAdTags';
import './HomeClinic.css';
import './BasicStart.css';

/**
 * /basic: ad landing page for one and two chair clinics (words and switches: src/data/basicStart.js). The site's menu is
 * on top since 28 Dec 2026 (owner: "so people can browse around as needed"; src/components/FilmPageHeader.js); its button
 * is this page's own: start. No form since 26 Dec 2026 (owner): the main button opens the phone's own
 * store, or the sign-up in the browser on a computer (src/lib/basicStartRoute.js). The browser sign-up gets everything
 * that is on this page's address (the ad's click id and utm tags), which is how that registration is matched back to the
 * ad; Google Play gets the click, the ad and this one tap's id as its referrer; the App Store takes nothing.
 *
 * Our pixel: BasicStartTap on every tap that starts. `to` = 'play' | 'appstore' | 'web' (where it leads), `place` = 'top'
 * (under the film) | 'after_list' (after "What you get") | 'bottom' (the last section) | 'sticky' (the bar at the foot of a
 * phone's screen) | 'menu' (the menu's button). The form's events (BasicForm, BasicFormQualified) went with the form.
 *
 * Aumy itself: a tap on a store button is also told to Aumy with the ad click this browser carries (STORE_TAPS,
 * src/lib/basicStoreTap.js), because the app that is then installed knows little of the ad. The browser route is not told:
 * it carries its own click.
 */
const BASIC = PLANS.find((p) => p.id === 'basic');
const HELP_WHATSAPP = `https://wa.me/${INDIA_WHATSAPP.number}`;
// The sign-up opens in this same tab, so the tap waits this long for the pixel's event to leave before the page does.
const LEAVE_MS = 300;

function tellTap(to, place) {
  try {
    if (typeof window.fbq === 'function') window.fbq('trackCustom', 'BasicStartTap', { content_name: 'aumy_basic', to, place }, { eventID: `basictap_${Date.now()}_${Math.random().toString(36).slice(2, 10)}` });
  } catch (e) { /* the tag must never break the page */ }
}

const BasicStart = () => {
  useEffect(() => {
    // Opened from an ad the page is already on screen before this code arrives: never pull a reader back to the top.
    const root = document.getElementById('root');
    if (root && root.dataset.static) delete root.dataset.static; else window.scrollTo(0, 0);
    setPageSeo({ title: SEO.title, description: SEO.description, canonical: 'https://aumai.co.in/basic' });
  }, []);

  // Phone: the button at the foot of the screen shows only while none of the page's own main buttons is on screen. While
  // sign-up is closed the page has the form, and the button never shows over it either: there it lay over the form's own
  // button and looked like it, but only jumped to the form (25 Dec 2026).
  const heroRef = useRef(null);
  const afterRef = useRef(null);
  const finalRef = useRef(null);
  const formRef = useRef(null);
  const [inView, setInView] = useState(true);
  const stick = !inView;
  useEffect(() => {
    const spots = [heroRef, afterRef, finalRef, formRef].map((r) => r.current).filter(Boolean);
    if (!spots.length || typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      setInView(seen.size > 0);
    });
    spots.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Where the main button leads. The page arrives already drawn, before it can know the device, so it starts as the
  // sign-up in the browser (a real link, good on anything) and becomes the phone's own store once this code runs.
  const [route, setRoute] = useState(FIRST_ROUTE);
  // The ad's names go back on the address first (keepAdTags): the store link and the browser sign-up read them there.
  useEffect(() => { keepAdTags(); if (SIGNUP_OPEN) setRoute(startRoute()); }, []);
  const leaving = useRef(false);
  const tap = (to, place) => (e) => {
    if (leaving.current) { e.preventDefault(); return; }
    tellTap(to, place);
    if (STORE_TAPS.includes(to)) {
      // The id goes on the link only when Aumy was told it: an id nobody knows would say less than none. The link is read
      // after this handler, so the store opens with it.
      const id = to === 'play' ? newTapId() : null;
      if (tellStoreTap(to, id) && id) e.currentTarget.setAttribute('href', playUrl(window.location.search, id));
    }
    // A store link is followed by the tap itself, never by code a moment later: a real tap on a link is the surest way
    // to be handed to the store app, above all inside Instagram's and Facebook's own browsers, where most ad clicks open.
    // The page stays open behind the store, so the event still leaves. A new tab or window (a computer) keeps it open too.
    if (to !== 'web' || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    leaving.current = true;
    setTimeout(() => { leaving.current = false; window.location.assign(webSignupUrl()); }, LEAVE_MS);
  };

  // The price words, by Aumy's own answer (src/components/BasicOffer.js): with or without the first month free.
  const now = useBasicOffer();
  const offer = SHOW_PRICE && OFFER_ON && now.price !== 'over';
  const free = now.free && freeWords(now.free);
  // The free month stands in place of the 30-day refund (src/data/basicStart.js KNOW).
  const know = KNOW.items.map((k) => (free && k.decide ? free.know : k));
  const say = START[route.to];
  const startAt = (place) => (SIGNUP_OPEN
    ? <a href={route.href} className="ch-btn bs-cta" onClick={tap(route.to, place)}>{say.cta}</a>
    : <a href="#place" className="ch-btn bs-cta">{HERO.ctaClosed}</a>);
  // Under the button: what it does, and on an iPhone what to do after installing while the App Store holds the old version.
  const does = SIGNUP_OPEN && (
    <>
      <p className="bs-appnote bs-does">{say.line}</p>
      {route.to === 'appstore' && IOS_NEEDS_REOPEN && <p className="bs-appnote bs-does">{START.iosReopen}</p>}
    </>
  );
  const by = free && free.by && <span className="bs-by">{free.by}</span>;
  let price = <p className="bs-price"><a href="/pricing#basic">{HERO.price}</a></p>;
  if (offer && free) price = <p className="bs-price"><strong>{free.price}</strong> {free.after} {inr(OFFER.first)} a month {GST_NOTE}. {free.life}{by}</p>;
  else if (offer) price = <p className="bs-price"><strong>{inr(OFFER.first)} {GST_NOTE} {PER_MONTH}</strong> {OFFER.price}</p>;
  else if (SHOW_PRICE) price = <p className="bs-price">{free && <><strong>{free.price}</strong> {free.after} </>}{inr(BASIC.monthly)} {PER_MONTH} {GST_NOTE}{by}</p>;

  const menuCta = SIGNUP_OPEN ? { label: say.cta, href: route.href, onClick: tap(route.to, 'menu') } : { label: HERO.ctaClosed, href: '#place' };

  return (
    <>
    <OnboardingPausedBanner path="/basic" />
    <FilmPageHeader cta={menuCta} />
    <div className="ch-home bs">
      <section className="bs-hero">
        <div className="bs-wrap">
          {/* While Aumy gives the first month free, that is the headline (owner, 27 Dec 2026); the title goes under it. */}
          {free ? (
            <>
              <h1 className="bs-free">{free.big.month} <strong>{free.big.free}</strong></h1>
              <p className="bs-then">{offer && free.big.then} {free.by}</p>
              <p className="bs-title">{HERO.title}</p>
            </>
          ) : (
            <>
              <p className="bs-eyebrow">{HERO.eyebrow}</p>
              <h1>{HERO.title}</h1>
            </>
          )}
          <p className="bs-sub">{HERO.sub}</p>
          <BasicFilm film={free ? VSL_FREE : VSL} />
          <div ref={heroRef}>{startAt('top')}</div>
          {does}
          {price}
          {SIGNUP_OPEN && (
            <p className="bs-more">
              {route.to !== 'web' && <a href={webSignupUrl()} onClick={tap('web', 'top')}>{START.browser}</a>}
              <a href={HELP_WHATSAPP}>{START.help}</a>
            </p>
          )}
        </div>
      </section>

      <section className="bs-section">
        <div className="bs-wrap">
          <h2 className="bs-h">{GET.title}</h2>
          <p className="bs-lead">{GET.lead}</p>
          <ul className="bs-get">
            {GET.items.map((g) => (
              <li key={g.title}><h3>{g.title}</h3><p>{g.text}</p></li>
            ))}
          </ul>
          <div className="bs-getgo">
            <div ref={afterRef}>{startAt('after_list')}</div>
            {does}
          </div>
        </div>
      </section>

      {/* What the film says before the price: devices, commitment, refund, old records, the three questions. */}
      <section className="bs-section bs-tint">
        <div className="bs-wrap">
          <h2 className="bs-h">{KNOW.title}</h2>
          <ul className="bs-get">
            {know.map((k) => (
              <li key={k.title}><h3>{k.title}</h3><p>{k.text}</p></li>
            ))}
          </ul>
        </div>
      </section>

      {offer && (
        <section className="bs-offer">
          <div className="bs-wrap">
            {free ? <h2>{free.title}</h2> : <h2>{OFFER.title}</h2>}
            {/* Without either, the title is the price itself, so it is not said twice. */}
            {free && (
              <div className="bs-prices">
                <p><strong>{inr(OFFER.first)}</strong><span>{free.line}</span></p>
              </div>
            )}
            {by && <p>{by}</p>}
            <p>{OFFER.demand}</p>
            {free
              ? <ul className="bs-pay">{Object.values(free.rules).map((r) => <li key={r}>{r}</li>)}</ul>
              : <p className="bs-gst">{OFFER.gst}</p>}
            <p className="bs-after">{SETUP.none}</p>
            <p className="bs-gst">{SETUP.paper}</p>
            <p className="bs-gst">{SETUP.move} <a href={SETUP.tel}>{SETUP.call}</a>.</p>
          </div>
        </section>
      )}

      {/* Only while sign-up is closed: the form takes a place. Open, there is no form on the page (owner, 26 Dec 2026). */}
      {!SIGNUP_OPEN && <div ref={formRef}><BasicPlaceForm /></div>}

      <section className="bs-section bs-tint">
        <div className="bs-wrap">
          <h2 className="bs-h">{STEPS.title}</h2>
          <ol className="bs-steps">
            {STEPS.items.map((item) => (free && item.pay ? free.step : item)).map((s) => (
              <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bs-section">
        <div className="bs-wrap">
          <h2 className="bs-h">{GROW.title}</h2>
          <p className="bs-lead">{GROW.lead}</p>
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
            {/* No store buttons here: the page's main button is the download (owner, 26 Dec 2026). */}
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
          <div ref={finalRef}>{startAt('bottom')}</div>
          {does}
        </div>
      </section>

      <footer className="bs-foot">
        {/* Stood in the form (owner, 26 Dec 2026: "when they sign up they accept our agreement and terms"). The form, shown while sign-up is closed, has its own. */}
        {SIGNUP_OPEN && <p className="bs-agree">{PLACE.agree.before} <a href={PLACE.agree.href} target="_blank" rel="noopener noreferrer">{PLACE.agree.link}</a>{PLACE.agree.after}</p>}
        <a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="/refund">Cancellation and refunds</a>
        <span>AUM AI</span>
      </footer>

      <div className={`bs-stick${stick ? ' on' : ''}`}>{startAt('sticky')}</div>
    </div>
    </>
  );
};

export default BasicStart;
