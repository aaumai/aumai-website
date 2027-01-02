/* eslint-disable testing-library/no-node-access -- the description Google reads is a meta tag */
import React from 'react';
import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import PricingPage from './PricingPage';
import CancellationRefund from './CancellationRefund';

// /pricing and /refund follow the same answer as /basic (src/components/BasicOffer.js): no page offers a free month that the
// sign-up does not give, and nothing is wrong the day after the last day to sign up. The free month's switch is OFF on the site
// since 30 Dec 2026 (basicSwitches.js) and ON in this file only, for when it is given again; off: PricingPage.test.js.
jest.mock('../data/basicSwitches', () => ({ ...jest.requireActual('../data/basicSwitches'), BASIC_FREE_MONTH: true }));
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
  expect(pricing).toContain('After your free month, ₹6,740 a month + GST.');
  expect(document.querySelector('meta[name="description"]')).toHaveAttribute('content', expect.stringContaining('the first month is free when you sign up yourself by 31 January.'));
  const refund = await text(CancellationRefund, '2026-12-28', answer({ ...LEFT, free_month: FREE }));
  expect(refund).toContain('The first month is free for a clinic that signs up for Aumy Basic itself by 31 January.');
  expect(refund).toContain('Cancel before your free month ends and nothing more is taken.');
  expect(refund).toContain('A clinic that paid for its first month before we made it free keeps our refund promise');
});

// Owner, 28 Dec 2026: "no autopay set up for trial skip it auto pay only once first month ends".
test('it begins with the sign-up: no autopay and no ₹1 is asked at sign-up, on both pages', async () => {
  const now = answer({ ...LEFT, free_month: { ...FREE, nothing_to_pay: true } });
  const pricing = await text(PricingPage, '2026-12-28', now);
  expect(pricing).toContain('The first month is free when you sign up yourself.Sign up by 31 January.You pay nothing when you sign up.');
  expect(pricing).not.toMatch(/₹1(?![,\d])|You approve autopay/);
  const refund = await text(CancellationRefund, '2026-12-28', now);
  expect(refund).toContain('You pay nothing when you sign up.');
  expect(refund).toContain('Nothing is taken by itself: to keep Aumy, you pay for your first month in Plan & billing and approve UPI autopay there.');
  expect(refund).not.toMatch(/₹1(?![,\d])/);
});

test.each([
  ['Aumy does not give it (yet, or any more)', '2026-12-28', answer(LEFT)],
  ['1 February', '2027-02-01', answer(LEFT)],
  ['1 February, and an answer from the day before', '2027-02-01', answer({ ...LEFT, free_month: FREE })],
])('no free month, %s: neither page offers it; the price stays', async (_name, day, fetchMock) => {
  const pricing = await text(PricingPage, day, fetchMock);
  expect(pricing).not.toMatch(OFFERED);
  expect(pricing).toContain('₹6,740/ month+ GST');
  expect(pricing).not.toMatch(/5,000 a month|₹5,000(?! more than Pro)|10,000|for life/);
  expect(document.querySelector('meta[name="description"]').getAttribute('content')).not.toMatch(/free/);
  const refund = await text(CancellationRefund, day, fetchMock);
  expect(refund).not.toMatch(OFFERED);
  expect(refund).not.toMatch(/Aumy Basic|autopay|free month/); // the page as it was
});

// The built pages say it since the free month is on (BASIC_FREE_MONTH_IN_BUILD), always with its last day.
test('Aumy cannot be read: no page offers a free month (off since 29 Dec 2026); the price stays', async () => {
  const pricing = await text(PricingPage, '2026-12-28', offline);
  expect(pricing).not.toMatch(OFFERED);
  expect(pricing).toContain('₹6,740');
  expect(pricing).not.toMatch(/₹5,000(?! more than Pro)|10,000/);
  const refund = await text(CancellationRefund, '2026-12-28', offline);
  expect(refund).not.toMatch(/free month|31 January/);
});

test('the words of the free month have no "for life" and no older price, whatever Aumy says about the ₹5,000 of before', async () => {
  for (const price_open of [true, false]) {
    const pricing = await text(PricingPage, '2026-12-28', answer({ ...LEFT, price_open, free_month: FREE }));
    expect(pricing).toContain('After your free month, ₹6,740 a month + GST.');
    expect(pricing).toContain('autopay takes ₹7,953.20 a month: ₹6,740 + 18% GST.');
    expect(pricing).not.toMatch(/for life|₹5,000(?! more than Pro)|5,900|10,000/);
  }
});
