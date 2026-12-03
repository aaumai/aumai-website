import React from 'react';
import { Link } from 'react-router-dom';
import { SWITCH } from '../data/offer';
import './SwitchBand.css';

/** The switch band (owner, 3 Dec 2026): stuck with your old clinic software? We move all your data. Words: src/data/offer.js SWITCH (prerender twin in scripts/prerender.js). */
const SwitchBand = () => (
  <section className="switch-band" id="switch" aria-labelledby="switch-title">
    <div className="ch-container ch-narrow switch-band-inner">
      <h2 id="switch-title" className="switch-band-title">{SWITCH.title}</h2>
      <p className="switch-band-sub">{SWITCH.sub}</p>
      <Link to={SWITCH.cta.to} className="ch-btn ch-btn-primary switch-band-cta">{SWITCH.cta.label}</Link>
    </div>
  </section>
);

export default SwitchBand;
