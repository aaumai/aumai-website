import React, { useEffect } from 'react';
import { setPageSeo } from '../utils/seo';
import { FORM, PATH, SEO } from '../data/onboardingPaused';
import { PausedWaitlistForm, usePausedWaitlist } from '../components/OnboardingPaused';
import './HomeClinic.css';

/** /waitlist (owner, 29 Dec 2026): the waitlist form as a page of its own, so its address can be shared. The banner says why. */
export default function WaitlistPage() {
  const list = usePausedWaitlist();
  useEffect(() => {
    setPageSeo({ title: SEO.title, description: SEO.description, canonical: `https://aumai.co.in${PATH}` });
  }, []);
  return (
    <div className="ch-home">
      <section className="op-page">
        <div className="ch-container ch-narrow">
          <div className="op-sheet">
            <h1 className="ch-h2">{FORM.title}</h1>
            <div className="op-card"><PausedWaitlistForm list={list} /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
