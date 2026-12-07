import React from 'react';
import { OUTCOME } from '../data/offer';
import './OutcomeBlock.css';

/**
 * The outcome block (owner, 3 Dec 2026): two lines in place of every feature list on the site.
 * "I dont want our feature list to be on the website, for that they call us. We keep it simple and provide clarity."
 * Words: src/data/offer.js OUTCOME (scripts/prerender.js writes the same two lines into the crawler HTML).
 */
const OutcomeBlock = ({ id, tint = true }) => (
  <section className={`ch-section outcome-block${tint ? ' ch-tint' : ''}`} id={id} aria-labelledby={id ? `${id}-title` : undefined}>
    <div className="ch-container ch-narrow">
      <h2 id={id ? `${id}-title` : undefined} className="outcome-line">{OUTCOME.title}</h2>
      <p className="outcome-sub">{OUTCOME.promise} {OUTCOME.sub}</p>
    </div>
  </section>
);

export default OutcomeBlock;
