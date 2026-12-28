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

// Owner, 28 Dec 2026: "from our pricing page for aumy basic we need see details button which navigates to basic page".
test('/pricing: Basic has "See details", which opens /basic with the film; no other plan has it', () => {
  window.scrollTo = jest.fn();
  const { container } = render(<MemoryRouter><PricingPage /></MemoryRouter>);
  const buttons = [...container.querySelectorAll('a')].filter((a) => a.textContent === 'See details');
  expect(buttons).toHaveLength(1);
  expect(buttons[0]).toHaveAttribute('href', '/basic?utm_source=website&utm_medium=pricing');
  expect(buttons[0].closest('article')).toHaveAttribute('id', 'basic');
  // Under the download button, which stays the first thing to press.
  expect(buttons[0].previousElementSibling).toHaveTextContent('Download the app');
});
