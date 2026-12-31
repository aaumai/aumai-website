import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdsPartnerPage from './AdsPartnerPage';
import { ADS_PARTNER as P } from '../data/adsPartner';
import { CONTACT_API } from '../lib/sendContact';

const TYPED = { name: 'Dr Asha Rao', whatsapp: '98220 41377', email: 'asha@example.com', city: 'Pune', ads: 'https://fb.me/ad-one', result: '42 booked patients in a month' };

beforeEach(() => {
  window.scrollTo = jest.fn();
  window.fbq = jest.fn();
  global.fetch = jest.fn(async () => ({ json: async () => ({ success: true }) }));
  window.history.pushState({}, '', '/ads-partner?utm_content=hook2&ad_id=123');
});

const box = (k) => screen.getByRole('textbox', { name: new RegExp(`^${P.labels[k].replace('?', '\\?')}`) });
const type = (k, value) => fireEvent.input(box(k), { target: { value } });
const press = () => fireEvent.click(screen.getByRole('button', { name: P.send }));
const fill = (over = {}) => {
  Object.entries({ ...TYPED, ...over }).forEach(([k, v]) => type(k, v));
  ['3 to 10', 'Under ₹50,000', 'Video editing', 'Pictures'].forEach((n) => fireEvent.click(screen.getByLabelText(n)));
};
const kept = () => Object.entries(TYPED).forEach(([k, v]) => expect(box(k)).toHaveValue(v));

test('nothing filled: every field says what is wrong, nothing is sent', () => {
  render(<AdsPartnerPage />);
  press();
  Object.values(P.problems).forEach((words) => expect(screen.getAllByText(words).length).toBeGreaterThan(0));
  expect(box('name')).toHaveFocus();
  expect(global.fetch).not.toHaveBeenCalled();
  expect(window.fbq).not.toHaveBeenCalled();
});

test('the ads box must hold a link', () => {
  render(<AdsPartnerPage />);
  fill({ ads: 'I made many ads. e.g. for implants.' });
  press();
  expect(screen.getByText(P.problems.ads)).toBeInTheDocument();
  expect(box('ads')).toHaveFocus();
  expect(global.fetch).not.toHaveBeenCalled();
});

test('sends readable lines, says thank you, one event with nothing typed in it', async () => {
  render(<AdsPartnerPage />);
  fill();
  press();
  expect(await screen.findByRole('status')).toHaveTextContent('Thank you, Asha. I read it and message you on WhatsApp if it fits. Jayesh');
  const [url, opt] = global.fetch.mock.calls[0];
  expect(url).toBe(CONTACT_API);
  expect(JSON.parse(opt.body)).toEqual({
    name: TYPED.name, email: TYPED.email, company: 'Pune', service: 'Meta ads partner',
    message: 'WhatsApp: +91 9822041377\nCity: Pune\nDental clinics: 3 to 10\nAd spend a month: Under ₹50,000\nMakes: Video editing, Pictures\n\nBest result:\n42 booked patients in a month\n\nAds:\nhttps://fb.me/ad-one\n\nFrom ad: hook2 / 123',
  });
  expect(window.fbq.mock.calls).toEqual([['track', 'SubmitApplication', { content_name: 'ads_partner' }, { eventID: expect.any(String) }]]);
  const told = JSON.stringify(window.fbq.mock.calls);
  [...Object.values(TYPED), 'Asha', '9822041377'].forEach((v) => expect(told).not.toContain(v));
});

test.each([
  ['an error', () => Promise.reject(new Error('offline')), P.failed],
  ['a refusal', async () => ({ json: async () => ({ success: false, blocked: true, error: 'We cannot take this.' }) }), 'We cannot take this.'],
])('%s: says so, keeps what was typed, no event, can send again', async (_, answer, words) => {
  global.fetch = jest.fn(answer);
  render(<AdsPartnerPage />);
  fill();
  press();
  expect(await screen.findByText(words)).toBeInTheDocument();
  kept();
  expect(screen.getByLabelText('3 to 10')).toBeChecked();
  expect(window.fbq).not.toHaveBeenCalled();
  press();
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  await screen.findByText(words);
});

test('no double send', async () => {
  let answer;
  global.fetch = jest.fn(() => new Promise((r) => { answer = r; }));
  render(<AdsPartnerPage />);
  fill();
  press();
  const button = screen.getByRole('button', { name: P.sending });
  expect(button).toBeDisabled();
  fireEvent.click(button);
  fireEvent.submit(button.closest('form'));
  expect(global.fetch).toHaveBeenCalledTimes(1);
  answer({ json: async () => ({ success: true }) });
  await screen.findByRole('status');
  expect(window.fbq).toHaveBeenCalledTimes(1);
});

test('taps and sends in the form never reach a listener on document (our tag, the pixel)', async () => {
  const heard = jest.fn();
  document.addEventListener('click', heard, true);
  document.addEventListener('submit', heard, true);
  render(<AdsPartnerPage />);
  fill();
  press();
  await screen.findByRole('status');
  expect(heard).not.toHaveBeenCalled();
  document.removeEventListener('click', heard, true);
  document.removeEventListener('submit', heard, true);
});
