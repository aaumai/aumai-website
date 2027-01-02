import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import PricingPage from './PricingPage';
import GetApp from './GetApp';
import CancellationRefund from './CancellationRefund';
import { PLANS, FAQS, SEO, SUMMARY } from '../data/pricing';

const CALL_URL = 'https://calendar.app.google/tecaeebTBEWSoJnV7';
const CALL = 'Stuck anywhere? Book a free call with the Aumy team.';

// "₹5,000" was Basic's price until 30 Dec 2026 and must stand nowhere, except in Ultra's one sentence against Pro.
const withoutDeal = (s) => s.split('Only ₹5,000 more than Pro:').join('');

// Owner, 30 Dec 2026: "I want the price or basic to be 7k + gst for all the new clients going forward"; ₹6,740 since 2 Jan 2027. The other plans did not change.
test('/pricing: Basic is ₹6,740, the other plans as before, and no older price stands anywhere', () => {
  window.scrollTo = jest.fn();
  expect(PLANS.map((p) => p.monthly)).toEqual([6740, 15000, 20000, 30000]);
  const { container } = render(<MemoryRouter><PricingPage /></MemoryRouter>);
  expect([...container.querySelectorAll('.pr-price')].map((p) => p.textContent)).toEqual(['₹6,740/ month', '₹15,000/ month', '₹20,000/ month', '₹30,000/ month']);
  expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', expect.stringContaining('Basic ₹6,740,'));
  expect(withoutDeal(container.textContent + JSON.stringify([PLANS, FAQS, SEO]) + SUMMARY)).not.toMatch(/₹5,?000|5,?900|₹7,?000|10,?000|for life/);
});

// Owner, 28 Dec 2026: "from our pricing page for aumy basic we need see details button which navigates to basic page", then
// "and for pro and ulta we ca send them to /start or whatever our other vsl page is" (/start forwards to /call).
test('/pricing: "See details" opens each plan\'s own film page, under the button that comes first', () => {
  window.scrollTo = jest.fn();
  const { container } = render(<MemoryRouter><PricingPage /></MemoryRouter>);
  const buttons = [...container.querySelectorAll('a')].filter((a) => a.textContent === 'See details');
  // No utm tags: on our own links they would replace the ad a visitor came from.
  expect(buttons.map((a) => [a.closest('article').id, a.getAttribute('href'), a.previousElementSibling.textContent])).toEqual([
    ['basic', '/basic', 'Download the app'],
    ['pro', '/call', 'Book a call with Jayesh'],
    ['ultra', '/call', 'Book a call with Jayesh'],
  ]);
});

// Aumy answers with the ₹5,000 of before for some minutes after this site is live, and could answer with a free month: no page follows it.
test('/pricing and /refund: the same whatever Aumy answers', async () => {
  window.scrollTo = jest.fn();
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data: { places_total: 25, places_taken: 17, places_left: 8, signup_open: true, price_open: true, free_month: { on: true, days: 30, start_within_days: 7, approval_minor: 100 } } }) }));
  for (const Page of [PricingPage, CancellationRefund]) {
    const { container, unmount } = render(<MemoryRouter><Page /></MemoryRouter>);
    const before = container.textContent;
    await act(async () => { await new Promise((ok) => { setTimeout(ok, 0); }); });
    expect(container.textContent).toBe(before);
    expect(withoutDeal(before)).not.toMatch(/₹5,000|5,900|for life|month is free|free month/i);
    unmount();
  }
});

// Owner, 30 Dec 2026: "if they are stuck anywhere they can book a free setup call with Aumy team".
test('the free setup call: in the Basic card only, and on /app, a quiet link each time', () => {
  window.scrollTo = jest.fn();
  const { unmount } = render(<MemoryRouter><PricingPage /></MemoryRouter>);
  const link = screen.getByRole('link', { name: CALL });
  expect(link).toHaveAttribute('href', CALL_URL);
  expect(link.closest('article').id).toBe('basic');
  expect(link).not.toHaveClass('ch-btn');
  // What is paid stays paid, in the same card.
  expect(link.closest('.pr-setup')).toHaveTextContent('Moving patient data from another software? A one-time setup fee applies.');
  unmount();
  render(<GetApp />);
  expect(screen.getByRole('link', { name: CALL })).toHaveAttribute('href', CALL_URL);
  expect(screen.getByRole('link', { name: 'Or sign up in your browser' })).toHaveAttribute('href', 'https://aumy.aumai.co.in/signup?plan=basic');
});

// Owner, 2 Jan 2027: Ultra is the plan we recommend, and the card says why, from the two plans' own numbers.
test('/pricing: Ultra is the recommended plan, with its one line against Pro', () => {
  window.scrollTo = jest.fn();
  const { container } = render(<MemoryRouter><PricingPage /></MemoryRouter>);
  expect([...container.querySelectorAll('.pr-badge')].map((b) => [b.closest('article').id, b.textContent])).toEqual([['ultra', 'Recommended']]);
  expect([...container.querySelectorAll('.pr-plan-featured')].map((a) => a.id)).toEqual(['ultra']);
  expect([...container.querySelectorAll('.pr-deal')].map((d) => [d.closest('article').id, d.textContent])).toEqual([
    ['ultra', 'Only ₹5,000 more than Pro: twice the conversations, twice the call minutes, ads and campaigns.'],
  ]);
  expect(container.querySelector('#ultra .pr-usage p').textContent).toBe('4,000 WhatsApp conversations and 600 call minutes a month.');
  // "Everything in Ultra, in every clinic" holds for the numbers too.
  expect(container.querySelector('#business .pr-usage p').textContent).toBe('4,000 WhatsApp conversations and 600 call minutes a month, for each clinic.');
});
