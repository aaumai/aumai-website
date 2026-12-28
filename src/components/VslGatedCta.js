import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NEEDS } from '../data/basicStart';
import { formGatePassedInTab, onFormGatePass } from '../utils/vslFormGate';

/**
 * The home hero's "Book a call with Jayesh" button (owner, 28 Dec 2026: "gate that forward on the same 30% rule"). Under 30% of
 * the sales video this tab has played, it is a line and the Aumy Basic WhatsApp link instead, and no forward to /apply is
 * offered. At 30% it is the button again, and its forward says ?watched=1: the booking page then skips the video, as it does
 * for the site's own watchers. Rule and measure: utils/vslFormGate.js; the pass is kept for the tab.
 */
// DRAFT, pending the owner's approval (28 Dec 2026): not approved yet.
const WORDS = {
  underThirty: 'You have not watched enough of the video for us to know if Aumy is right for your clinic yet. Start with Aumy Basic on WhatsApp.',
};

export default function VslGatedCta({ cta }) {
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    setPassed(formGatePassedInTab());
    return onFormGatePass(() => setPassed(true));
  }, []);

  if (passed) {
    return <Link to={`${cta.to}?watched=1`} className="ch-btn ch-btn-primary">{cta.label}</Link>;
  }
  return (
    <div className="vsl-gate-under">
      <p>{WORDS.underThirty}</p>
      {/* The Aumy Basic WhatsApp link already in this site's config (basicStart.js NEEDS.waLink). */}
      <a href={NEEDS.waLink} className="ch-btn ch-btn-primary">{NEEDS.waCta}</a>
    </div>
  );
}
