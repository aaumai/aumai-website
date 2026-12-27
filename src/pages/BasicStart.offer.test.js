import React from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import BasicStart from './BasicStart';

// The price words of /basic follow Aumy's own answer (src/components/BasicOffer.js). Owner, 27 Dec 2026: the ₹5,000 goes on
// after the 25th clinic; "first 25" is said until the 25 are taken; no page ever shows a number of places.
const API = 'https://aumy.aumai.co.in/api/v1/public/basic-offer';
const answer = (data, ok = true) => () => Promise.resolve({ ok, json: () => Promise.resolve({ success: ok, data }) });
const LEFT = { places_total: 25, places_taken: 16, places_left: 9, signup_open: true, price_open: true };
const GONE = { ...LEFT, places_taken: 25, places_left: 0 };
const NEVER = /waiting list|places? (are |is )?(left|taken)|\b(9|16) (places?|clinics?)\b/i;

beforeEach(() => { window.scrollTo = jest.fn(); });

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

test('places are left: exactly the words the page arrives with', async () => {
  const c = await pageWith(answer(LEFT));
  expect(price()).toBe('₹5,000 + GST / month for the first 25 clinics.');
  expect(block('bs-offer').textContent).toMatch(new RegExp('^The first 25 clinics pay half. For life.₹5,000a month, for life'
    + 'Nearly 200 small clinics asked us for Aumy in the last three months.All prices are per clinic, \\+ 18% GST.'));
  expect(c.textContent).not.toMatch(NEVER);
  // Owner, 27 Dec 2026: the ₹5,000 goes on, so no page says what clinic number 26 pays.
  expect(c.textContent).not.toMatch(/number 26|\b26\b|10,000/);
});

test('the 25 are taken: the same price for life, said once, no "first 25", no clinic number 26, no ₹10,000, no waiting list', async () => {
  await pageWith(answer(LEFT));
  const before = block('bs-offer').textContent.split('+ 18% GST.')[1];
  document.body.innerHTML = '';
  const c = await pageWith(answer(GONE));
  expect(price()).toBe('₹5,000 + GST / month for life.');
  expect(within(block('bs-offer')).getByRole('heading', { level: 2 })).toHaveTextContent('₹5,000 a month. For life.');
  expect(block('bs-offer').textContent).toBe('₹5,000 a month. For life.'
    + `Nearly 200 small clinics asked us for Aumy in the last three months.All prices are per clinic, + 18% GST.${before}`);
  expect(c.textContent).not.toMatch(NEVER);
  expect(c.textContent).not.toMatch(/first 25|number 26|\b25\b|10,000|pay half/i);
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
  expect(price()).toBe('₹5,000 + GST / month for the first 25 clinics.');
  expect(screen.getByRole('heading', { name: 'The first 25 clinics pay half. For life.' })).toBeInTheDocument();
  expect(c.textContent).not.toMatch(NEVER);
});

test('the last place goes while the page is open: the words change when the visitor comes back to it', async () => {
  await pageWith(answer(LEFT));
  expect(price()).toMatch(/first 25/);
  global.fetch.mockImplementation(answer(GONE));
  act(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await waitFor(() => expect(price()).toBe('₹5,000 + GST / month for life.'));
  expect(global.fetch).toHaveBeenCalledTimes(2);
});
