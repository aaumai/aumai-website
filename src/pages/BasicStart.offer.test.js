import React from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BasicStart from './BasicStart';

// Owner, 30 Dec 2026: Aumy Basic is ₹6,740 a month + GST for every new clinic, and not "for life". The film stays and still speaks
// of ₹5,000 for the first 25 clinics, so the line under it says that this offer is over. The page says the same whatever Aumy
// answers: the website goes live a few minutes before the sign-up's own price changes.
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';
const answer = (data, ok = true) => () => Promise.resolve({ ok, json: () => Promise.resolve({ success: ok, data }) });
const LEFT = { places_total: 25, places_taken: 17, places_left: 8, signup_open: true, price_open: true };
const GONE = { ...LEFT, places_taken: 25, places_left: 0 };
const FREE = { on: true, days: 30, start_within_days: 7, approval_minor: 100, sign_up_by: '2027-01-31' };
const OVER = 'The ₹5,000 offer for the first 25 clinics is over. Aumy Basic is now ₹6,740 a month + GST.';
const NEVER = /waiting list|places? (are |is )?(left|taken|gone|full)|\b(8|9|16|17) (places?|clinics?)\b|clinics? (are |is )?(full|taken)/i;

beforeEach(() => { window.scrollTo = jest.fn(); });
afterEach(() => jest.restoreAllMocks());

/** The page once Aumy has answered. */
async function pageWith(fetchMock) {
  global.fetch = jest.fn(fetchMock);
  const { container } = render(<BasicStart />);
  await act(async () => { await new Promise((ok) => { setTimeout(ok, 0); }); });
  expect(global.fetch).toHaveBeenCalledWith(API, expect.anything());
  return container;
}
/** The block of the page with this class; null when it is not there. */
const block = (name) => screen.queryByText((_text, el) => el.classList.contains(name));

describe.each([
  ['before the sign-up\'s price changes', answer(LEFT)],
  ['after it (price_open false)', answer({ ...LEFT, price_open: false })],
  ['all 25 places used', answer({ ...GONE, price_open: false })],
  ['Aumy still, or again, sends a free month', answer({ ...LEFT, free_month: FREE })],
  ['an answer without price_open', answer({ places_total: 25, places_taken: 25, places_left: 0, signup_open: true })],
  ['no answer', () => Promise.reject(new Error('offline'))],
  ['Aumy cannot read it (503)', answer(undefined, false)],
  ['something that is not our answer', () => Promise.resolve({ ok: true, json: () => Promise.reject(new Error('not JSON')) })],
])('%s', (_name, fetchMock) => {
  test('₹6,740 a month + GST, never "for life", and nothing free', async () => {
    const c = await pageWith(fetchMock);
    expect(block('bs-price').textContent).toBe('₹6,740 a month + GSTAbout ₹225 a day + GST');
    expect(block('bs-offer').textContent).toMatch(/^₹6,740 a month \+ GST\.Nearly 200 small clinics asked us for Aumy in the last three months\.₹7,953.20 a month with 18% GST, for one clinic\.No setup fee when you sign up yourself\./);
    expect(c.textContent.replace(OVER, '')).not.toMatch(/5,000|5,900|10,000|for life|\b2[56]\b|pay half/i);
    expect(c.textContent).not.toMatch(NEVER);
    expect(c.textContent).not.toMatch(/free month|month is free|pay nothing|autopay/i);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aumy is now for one-chair clinics too.');
  });
  test('right under the film: the ₹5,000 it speaks of is over; once on the page', async () => {
    const c = await pageWith(fetchMock);
    const line = screen.getByText(OVER);
    expect(line.tagName).toBe('FIGCAPTION');
    expect(line.previousElementSibling).toHaveClass('bs-stage');
    expect(c.textContent.split('₹5,000')).toHaveLength(2);
  });
  test('the first payment at sign-up, with the refund of the terms it accepts', async () => {
    const c = await pageWith(fetchMock);
    expect(c.textContent).toContain('Pay for your first month');
    expect(c.textContent).toContain('If within 30 days of your first payment you feel Aumy is not working for your clinic, tell us and we refund what you paid.');
  });
});
