import React from 'react';
import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import PricingPage from './PricingPage';
import CancellationRefund from './CancellationRefund';

// /pricing and /refund follow the same answer as /basic (src/components/BasicOffer.js): no page offers a free month that the
// sign-up does not give, and nothing is wrong the day after the last day to sign up.
const LEFT = { places_total: 25, places_taken: 16, places_left: 9, signup_open: true, price_open: true };
const FREE = { on: true, days: 30, start_within_days: 7, approval_minor: 100, sign_up_by: '2027-01-31' };
const answer = (data) => () => Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true, data }) });
const offline = () => Promise.reject(new Error('offline'));

async function text(Page, day, fetchMock) {
  jest.spyOn(Date, 'now').mockReturnValue(Date.parse(`${day}T06:30:00Z`));
  window.scrollTo = jest.fn();
  global.fetch = jest.fn(fetchMock);
  const { container } = render(<MemoryRouter><Page /></MemoryRouter>);
  await act(async () => { await new Promise((ok) => { setTimeout(ok, 0); }); });
  return container.textContent;
}
afterEach(() => jest.restoreAllMocks());
const OFFERED = /first month free|month is free|first month of Basic free|Sign up by/i;

test('the free month is on: both pages say it, with the last day', async () => {
  const pricing = await text(PricingPage, '2026-12-28', answer({ ...LEFT, free_month: FREE }));
  expect(pricing).toContain('First month free');
  expect(pricing).toContain('The first month is free when you sign up yourself.Sign up by 31 January.You approve autopay');
  expect(pricing).toContain('Yes, for every clinic that signs up itself by 31 January.');
  expect(pricing).toContain('₹5,000 / month+ GST, yours for life'.replace(' / ', '/ '));
  expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', expect.stringContaining('first month free if you sign up by 31 January.'));
  expect(await text(CancellationRefund, '2026-12-28', answer({ ...LEFT, free_month: FREE }))).toContain('The first month is free for a clinic that signs up for Aumy Basic itself by 31 January.');
});

test.each([
  ['Aumy does not give it (yet, or any more)', '2026-12-28', answer(LEFT)],
  ['1 February', '2027-02-01', answer(LEFT)],
  ['1 February, and Aumy cannot be read', '2027-02-01', offline],
])('no free month, %s: neither page offers it; ₹5,000 for who signs up itself stays', async (_name, day, fetchMock) => {
  const pricing = await text(PricingPage, day, fetchMock);
  expect(pricing).not.toMatch(OFFERED);
  expect(pricing).toContain('₹5,000 a month + GST when you sign up yourself, ₹10,000 a month + GST when our team sets it up for you.');
  expect(document.querySelector('meta[name="description"]').getAttribute('content')).not.toMatch(/free/);
  const refund = await text(CancellationRefund, day, fetchMock);
  expect(refund).not.toMatch(OFFERED);
  expect(refund).not.toContain('Each clinic gets');
  expect(refund).toContain('If you paid for your first month before we made it free, your refund promise stays');
});

test('we ended the ₹5,000 (price_open false): /pricing says ₹10,000 and nothing of ₹5,000', async () => {
  const pricing = await text(PricingPage, '2026-12-28', answer({ ...LEFT, price_open: false }));
  expect(pricing).toContain('₹10,000/ month+ GST');
  expect(pricing).not.toMatch(/₹5,000|₹5,900|yours for life/);
});
