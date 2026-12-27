import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import PricingPage from './PricingPage';
import { PLANS, FAQS, SEO, SUMMARY } from '../data/pricing';

// Owner, 27 Dec 2026: "on pricing page make price of basic as 5k per month from 10k". The other plans did not change.
test('/pricing: Basic is ₹5,000, the other plans as before, and ₹10,000 stands nowhere', () => {
  window.scrollTo = jest.fn();
  expect(PLANS.map((p) => p.monthly)).toEqual([5000, 15000, 20000, 30000]);
  const { container } = render(<MemoryRouter><PricingPage /></MemoryRouter>);
  expect([...container.querySelectorAll('.pr-price')].map((p) => p.textContent)).toEqual(['₹5,000/ month', '₹15,000/ month', '₹20,000/ month', '₹30,000/ month']);
  expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', expect.stringContaining('Basic ₹5,000,'));
  expect(container.textContent + JSON.stringify([PLANS, FAQS, SEO]) + SUMMARY).not.toMatch(/10,?000/);
});
