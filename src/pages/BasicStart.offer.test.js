import React from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import BasicStart from './BasicStart';

// The price words of /basic follow Aumy's own answer (src/components/BasicOffer.js). Owner, 27 Dec 2026: the ₹5,000 goes on
// after the 25th clinic, and is the price on /pricing too; no page ever shows a number of places. The same evening:
// the first month is free. Aumy says so with free_month; without it in the answer the page is the one from before.
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';
const answer = (data, ok = true) => () => Promise.resolve({ ok, json: () => Promise.resolve({ success: ok, data }) });
const LEFT = { places_total: 25, places_taken: 16, places_left: 9, signup_open: true, price_open: true };
const FREE = { on: true, days: 30, start_within_days: 7, approval_minor: 100, sign_up_by: '2027-01-31' };
const FREE_PRICE = 'The first month is free. After that, ₹5,000 a month + GST. That price is yours for life.Sign up by 31 January.';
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
  expect(c.textContent).not.toMatch(/first 25|\b25\b|10,000|pay half|refund what you paid|Pay for your first month/i);
});

// Owner, 27 Dec 2026: "1st month Free should be at top in big bold letters that is hard for anyone to not notice".
test('while the first month is free, that is the headline above the film, with the price after it; else the page keeps its title', async () => {
  const c = await pageWith(answer({ ...LEFT, free_month: FREE }));
  const h1 = screen.getByRole('heading', { level: 1 });
  expect(h1).toHaveTextContent('First month FREE');
  expect(h1.nextSibling).toHaveTextContent('Then ₹5,000 a month + GST. Sign up by 31 January.');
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

test('the first month is free and we ended the ₹5,000: free, then the public price, and no offer', async () => {
  const c = await pageWith(answer({ ...GONE, price_open: false, free_month: FREE }));
  expect(price()).toBe('The first month is free. After that, ₹5,000 / month + GSTSign up by 31 January.');
  expect(block('bs-offer')).toBeNull();
  expect(c.textContent).not.toMatch(/for life|10,000/);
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
  expect(price()).toBe('₹5,000 + GST / month for life.');
  expect(c.textContent).not.toMatch(/free month|month is free|autopay|31 January/i);
});

test('31 January, late in the evening in India: still free', async () => {
  Date.now.mockReturnValue(Date.parse('2027-01-31T18:29:00Z')); // 23:59 in India
  await pageWith(answer({ ...LEFT, free_month: FREE }));
  expect(price()).toBe(FREE_PRICE);
});

test('Aumy gives no free month: the first payment at sign-up, with the refund of the terms it accepts', async () => {
  const c = await pageWith(answer(LEFT));
  expect(c.textContent).toContain('tell us and we refund what you paid.');
  expect(c.textContent).toContain('Pay for your first month');
  expect(c.textContent).not.toMatch(/free month|first month is free|autopay/i);
});

// ₹5,000 is the public price since 27 Dec 2026 (/pricing), so nobody "pays half" and nothing is only for the first 25.
test.each([['places are left', LEFT], ['the 25 are taken', GONE]])('no free month, %s: the price for life, said once in the band, nothing about 25 or ₹10,000', async (_name, data) => {
  const c = await pageWith(answer(data));
  expect(price()).toBe('₹5,000 + GST / month for life.');
  expect(block('bs-offer').textContent).toMatch(/^₹5,000 a month. For life.Nearly 200 small clinics asked us for Aumy in the last three months.All prices are per clinic, \+ 18% GST./);
  expect(c.textContent).not.toMatch(NEVER);
  expect(c.textContent).not.toMatch(/first 25|number 26|\b2[56]\b|10,000|pay half/i);
});

test('we ended the price: the public price and no offer', async () => {
  const c = await pageWith(answer({ ...GONE, price_open: false }));
  expect(price()).toBe('₹5,000 / month + GST'); // the price on /pricing since 27 Dec 2026
  expect(block('bs-offer')).toBeNull();
  expect(c.textContent).not.toMatch(NEVER);
  expect(c.textContent).not.toMatch(/first 25|for life|10,000/i);
});

test.each([
  ['no answer', () => Promise.reject(new Error('offline'))],
  ['Aumy cannot read it (503)', answer(undefined, false)],
  ['an older Aumy, without price_open, that says all are gone', answer({ places_total: 25, places_taken: 25, places_left: 0, signup_open: true })],
  ['something that is not our answer', () => Promise.resolve({ ok: true, json: () => Promise.reject(new Error('not JSON')) })],
])('not read (%s): the words stay as they are', async (_name, fetchMock) => {
  const c = await pageWith(fetchMock);
  // The built words: the free month, with its last day and year (BASIC_FREE_MONTH_IN_BUILD).
  expect(c.textContent).toContain('The first month is free.');
  expect(c.textContent).toContain('Sign up by 31 January 2027.');
  expect(c.textContent).toContain('You pay nothing when you sign up.');
  expect(c.textContent).not.toMatch(/₹1(?![,\d])/);
  expect(c.textContent).not.toMatch(/30 days to decide|refund what you paid|10,000/i);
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
  await waitFor(() => expect(price()).toBe('₹5,000 + GST / month for life.'));
  expect(global.fetch).toHaveBeenCalledTimes(2);
});
