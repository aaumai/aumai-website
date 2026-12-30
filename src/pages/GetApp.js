import React, { useEffect } from 'react';
import { setPageSeo } from '../utils/seo';
import { StoreBadge } from '../components/AppDownload';
import { GET_APP } from '../data/appStores';
import { GO, SETUP_CALL, SIGNUP_OPEN, SIGNUP_URL } from '../data/basicStart';
import './HomeClinic.css';
import './BasicStart.css';
import './GetApp.css';

/**
 * /app: one short link for the Aumy app (owner, 25 Dec 2026), for WhatsApp messages and invitations. A phone never reads
 * this page: a small script in the page's head (scripts/prerender.js) sends iPhones to the App Store and Android phones
 * to Google Play before anything is drawn. What is drawn is for a computer, and for a phone that comes back.
 */
const GetApp = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
    setPageSeo({ title: GET_APP.title, description: GET_APP.description, canonical: 'https://aumai.co.in/app' });
  }, []);

  return (
    <div className="ch-home bs ga">
      <header className="bs-top">
        <img src="/aumy-waves-lockup-dark.png" alt="Aumy" width="132" height="40" />
      </header>
      <section className="bs-hero">
        <div className="bs-wrap">
          <h1>{GET_APP.heading}</h1>
          <p className="bs-sub">{GET_APP.line}</p>
          <div className="bs-badges ga-badges">
            <StoreBadge store="ios" />
            <StoreBadge store="android" />
          </div>
          <div className="ga-qr">
            <img src="/app-qr.svg" alt="Scan code that opens the Aumy app in your phone's store" width="176" height="176" />
            <p>{GET_APP.scan}</p>
          </div>
          {SIGNUP_OPEN && <p className="bs-appnote"><a href={SIGNUP_URL}>{GO.browser}</a></p>}
          <p className="bs-appnote">{GET_APP.help} <a href={GET_APP.telHref}>{GET_APP.tel}</a></p>
          {SIGNUP_OPEN && <p className="bs-appnote"><a href={SETUP_CALL.url} target="_blank" rel="noopener noreferrer">{SETUP_CALL.text}</a></p>}
        </div>
      </section>
    </div>
  );
};

export default GetApp;
