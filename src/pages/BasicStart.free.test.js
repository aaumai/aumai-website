import React from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import BasicStart from './BasicStart';

// The first month free, for when it is given again: its switch is OFF on the site since 30 Dec 2026 (basicSwitches.js), and ON
// in this file only. The page follows Aumy's own answer (src/components/BasicOffer.js): Aumy says it with free_month, without it
// in the answer the page is the one of BasicStart.offer.test.js. The price after the month is the one price of the page.
jest.mock('../data/basicSwitches', () => ({ ...jest.requireActual('../data/basicSwitches'), BASIC_FREE_MONTH: true }));
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';
const answer = (data, ok = true) => () => Promise.resolve({ ok, json: () => Promise.resolve({ success: ok, data }) });
const LEFT = { places_total: 25, places_taken: 16, places_left: 9, signup_open: true, price_open: true };
const FREE = { on: true, days: 30, start_within_days: 7, approval_minor: 100, sign_up_by: '2027-01-31' };
const FREE_PRICE = 'The first month is free. After that, ₹6,740 a month + GST.Sign up by 31 January.';
const OVER = 'The ₹5,000 offer for the first 25 clinics is over. Aumy Basic is now ₹6,740 a month + GST.';
const PRICE = '₹6,740 a month + GSTAbout ₹225 a day + GST';
const GONE = { ...LEFT, places_taken: 25, places_left: 0 };
const NEVER = /waiting list|places? (are |is )?(left|taken)|\b(9|16) (places?|clinics?)\b/i;

/** The clock of the visitor: noon in India on this day. */
const on = (day) => jest.spyOn(Date, 'now').mockReturnValue(Date.parse(`${day}T06:30:00Z`));

beforeEach(() => { window.scrollTo = jest.fn(); on('2026-12-28'); });
afterEach(() => jest.restoreAllMocks());

/** The page once Aumy has answered, as one line of text. */
async function pageWith(fetchMock) {
  global.fetch = jest.fn(fetchMock);
  const { container } = render(<BasicStart />);
  await act(async () => { await new Promise((ok) => { setTimeout(ok, 0); }); });
  expect(global.fetch).toHaveBeenCalledWith(API, expect.anything());
  return container;
}
/** The block of the page with this class; null when it is not there. */
const block = (name) => screen.queryByText((_text, el) => el.classList.contains(name));
const price = () => block('bs-price').textContent;

test.each([['places are left', LEFT], ['the 25 are taken', GONE]])('the first month is free, %s: the same words, nothing about 25', async (_name, data) => {
  const c = await pageWith(answer({ ...data, free_month: FREE }));
  expect(price()).toBe(FREE_PRICE);
  expect(within(block('bs-offer')).getByRole('heading', { level: 2 })).toHaveTextContent('The first month is free.');
  expect(c.textContent).not.toMatch(NEVER);
  expect(c.textContent.replace(OVER, '')).not.toMatch(/\b25\b|5,000|10,000|for life|pay half|refund what you paid|Pay for your first month/i);
});

// Owner, 27 Dec 2026: "1st month Free should be at top in big bold letters that is hard for anyone to not notice".
test('while the first month is free, that is the headline above the film, with the price after it; else the page keeps its title', async () => {
  const c = await pageWith(answer({ ...LEFT, free_month: FREE }));
  const h1 = screen.getByRole('heading', { level: 1 });
  expect(h1).toHaveTextContent('First month FREE');
  expect(h1.nextSibling).toHaveTextContent('Then ₹6,740 a month + GST. Sign up by 31 January.');
  expect(block('bs-title').textContent).toBe('Aumy is now for one-chair clinics too.');
  expect(c.querySelectorAll('h1')).toHaveLength(1);
  document.body.innerHTML = '';
  await pageWith(answer(LEFT));
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Aumy is now for one-chair clinics too.');
  expect(block('bs-free')).toBeNull();
});

test('the numbers are the ones Aumy sends', async () => {
  const c = await pageWith(answer({ ...LEFT, free_month: { on: true, days: 31, start_within_days: 10, approval_minor: 200 } }));
  expect(c.textContent).toContain('Your free month is 31 days. It starts when Aumy is switched on for your clinic, or 10 days after you approve autopay');
  expect(c.textContent).toContain('pay just ₹2.');
});

test('the money after the free month is the price of today, with GST', async () => {
  const c = await pageWith(answer({ ...GONE, price_open: false, free_month: FREE }));
  expect(price()).toBe(FREE_PRICE);
  expect(c.textContent).toContain('After your free month, autopay takes ₹7,953.20 a month: ₹6,740 + 18% GST.');
  expect(c.textContent).not.toMatch(/for life|5,900|10,000/);
});

test('no last day in the answer: free, and nothing about a date; another date: that date', async () => {
  await pageWith(answer({ ...LEFT, free_month: { ...FREE, sign_up_by: undefined } }));
  expect(price()).toBe(FREE_PRICE.replace('Sign up by 31 January.', ''));
  document.body.innerHTML = '';
  await pageWith(answer({ ...LEFT, free_month: { ...FREE, sign_up_by: '2027-02-28' } }));
  expect(price()).toContain('Sign up by 28 February.');
});

test.each([
  ['Aumy no longer sends it', answer(LEFT)],
  ['an answer from the day before', answer({ ...LEFT, free_month: FREE })],
  ['Aumy cannot be read', () => Promise.reject(new Error('offline'))],
])('1 February, nobody touched the site, %s: nothing says free', async (_name, fetchMock) => {
  on('2027-02-01');
  const c = await pageWith(fetchMock);
  expect(price()).toBe(PRICE);
  expect(c.textContent).not.toMatch(/free month|month is free|autopay|31 January/i);
});

test('31 January, late in the evening in India: still free', async () => {
  Date.now.mockReturnValue(Date.parse('2027-01-31T18:29:00Z')); // 23:59 in India
  await pageWith(answer({ ...LEFT, free_month: FREE }));
  expect(price()).toBe(FREE_PRICE);
});

test('Aumy starts to give the free month while the page is open: the words change when the visitor comes back to it', async () => {
  const c = await pageWith(answer(LEFT));
  expect(c.textContent).not.toMatch(/free month|month is free/i);
  global.fetch.mockImplementation(answer({ ...LEFT, free_month: FREE }));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await waitFor(() => expect(price()).toBe(FREE_PRICE));
});

test('Aumy stops giving the free month while the page is open: the words change when the visitor comes back to it', async () => {
  await pageWith(answer({ ...LEFT, free_month: FREE }));
  expect(price()).toBe(FREE_PRICE);
  global.fetch.mockImplementation(answer(LEFT));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await waitFor(() => expect(price()).toBe(PRICE));
  expect(global.fetch).toHaveBeenCalledTimes(2);
});
