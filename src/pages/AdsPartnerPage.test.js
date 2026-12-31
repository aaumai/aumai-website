import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AdsPartnerPage, { DRAFT_KEY } from './AdsPartnerPage';
import { ADS_PARTNER as P } from '../data/adsPartner';
import { CONTACT_API } from '../lib/sendContact';

const TYPED = {
  name: 'Dr Asha Rao', whatsapp: '98220 41377', email: 'asha@example.com', city: 'Pune',
  names: 'Smile Dental, Pune, implants, running now', library: 'https://www.facebook.com/ads/library/?id=77', ads: 'https://fb.me/ad-one',
  treatment: 'Implants', adspend: '30000', leads: '90', came: 'not known',
  steps: 'Ad, then the form, then we call, then they visit the clinic.', test: 'Missing teeth? Eat what you love again.',
};

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = jest.fn();
  window.fbq = jest.fn();
  global.fetch = jest.fn(async () => ({ json: async () => ({ success: true }) }));
  window.history.pushState({}, '', '/ads-partner?utm_content=hook2&ad_id=123');
});

const el = (k) => document.getElementById(`ap-${k}`);
const type = (k, value = TYPED[k]) => fireEvent.input(el(k), { target: { value } });
const tick = (k, ...values) => values.forEach((v) => fireEvent.click(document.querySelector(`input[name="${k}"][value="${v}"]`)));
const button = (name) => screen.getByRole('button', { name });
const press = (name = P.next) => fireEvent.click(button(name));
const atStep = (n) => expect(screen.getByRole('heading', { name: P.stepTitle(n, P.steps[n - 1]) })).toBeInTheDocument();
const you = () => {
  ['name', 'whatsapp', 'email', 'city'].forEach((k) => type(k));
  tick('work', 'I work alone'); tick('share', 'Yes');
};
const proof = () => {
  tick('clinics', '3 to 10');
  ['names', 'library', 'ads', 'treatment', 'adspend', 'leads', 'came'].forEach((k) => type(k));
  tick('spend', 'Under ₹50,000');
};
const how = () => {
  tick('funnel', 'Facebook form', 'Phone call'); tick('writer', 'Mostly AI'); tick('makes', 'Video editing'); tick('capacity', '3 to 5');
  type('steps'); type('test');
};
const through = () => { you(); press(); proof(); press(); how(); };
const message = () => JSON.parse(global.fetch.mock.calls[0][1].body).message;

test('each step checks only itself, goes to the first problem, and Next never sends', () => {
  render(<AdsPartnerPage />);
  press();
  atStep(1);
  ['name', 'email', 'city'].forEach((k) => expect(screen.getByText(P.problems[k])).toBeInTheDocument());
  expect(screen.queryByText(P.problems.ads)).toBeNull();
  expect(el('name')).toHaveFocus();
  you(); press();
  atStep(2);
  expect(screen.getByRole('heading', { name: P.stepTitle(2, P.steps[1]) })).toHaveFocus();
  press();
  atStep(2);
  ['names', 'library', 'ads', 'treatment', 'came'].forEach((k) => expect(screen.getByText(P.problems[k])).toBeInTheDocument());
  proof(); press();
  atStep(3);
  press(P.send);
  ['steps', 'test'].forEach((k) => expect(screen.getByText(P.problems[k])).toBeInTheDocument());
  press(P.back);
  atStep(2);
  expect(el('names')).toHaveValue(TYPED.names);
  expect(global.fetch).not.toHaveBeenCalled();
  expect(window.fbq).not.toHaveBeenCalled();
});

test('a link that is not in the Ad Library is refused; "no ad is running" needs none', () => {
  render(<AdsPartnerPage />);
  you(); press(); proof();
  type('library', 'https://www.facebook.com/smiledental/posts/1'); press();
  atStep(2);
  expect(screen.getByText(P.problems.library)).toBeInTheDocument();
  ['facebook.com/ads/library?q=a', 'https://m.facebook.com/ads/library/?id=1', 'fb.com/ads/library/?id=2'].forEach((link) => {
    type('library', link); press(); atStep(3); press(P.back);
  });
  type('library', ''); tick('noad', 'yes'); press();
  atStep(3);
});

test('"None yet": the clinic questions go away and are sent as "-"', async () => {
  render(<AdsPartnerPage />);
  you(); press();
  tick('clinics', 'None yet');
  expect(el('names').closest('.ap-field')).not.toBeVisible();
  expect(el('library').closest('.ap-field')).not.toBeVisible();
  expect(el('treatment')).not.toBeVisible();
  type('ads'); tick('spend', 'Under ₹50,000'); press();
  atStep(3);
  how(); press(P.send);
  await screen.findByRole('status');
  expect(message()).toContain('Dental clinics: None yet\nWhich clinics:\n-\nAd Library:\n-\n');
  expect(message()).toContain('Best clinic, leads: -');
});

test('sends three headed parts, says thank you, one event with nothing typed in it, and the draft is gone', async () => {
  const view = render(<AdsPartnerPage />);
  through(); press(P.send);
  expect(await screen.findByRole('status')).toHaveTextContent('Thank you, Asha. I read it and message you on WhatsApp if it fits. Jayesh');
  const [url, opt] = global.fetch.mock.calls[0];
  expect(url).toBe(CONTACT_API);
  expect(JSON.parse(opt.body)).toMatchObject({ name: TYPED.name, email: TYPED.email, company: 'Pune', service: 'Meta ads partner' });
  expect(message()).toBe([
    'YOU', 'WhatsApp: +91 9822041377', 'City: Pune', 'Works: I work alone', 'Share, no salary: Yes', '',
    'PROOF', 'Dental clinics: 3 to 10', 'Which clinics:', TYPED.names, 'Ad Library:', TYPED.library, 'Own ads:', TYPED.ads,
    'Client spend a month: Under ₹50,000', 'Best clinic, treatment: Implants', 'Best clinic, ad spend (₹): 30000', 'Best clinic, leads: 90',
    'Best clinic, patients who came: not known', 'Numbers screenshot: -', '',
    'HOW THEY WORK', 'Funnel: Facebook form, Phone call', 'Ad to chair:', TYPED.steps, 'Writes texts: Mostly AI', 'Makes: Video editing',
    '2-line test:', TYPED.test, 'New clinics next month: 3 to 5', '', 'From ad: hook2 / 123',
  ].join('\n'));
  expect(window.fbq.mock.calls).toEqual([['track', 'SubmitApplication', { content_name: 'ads_partner' }, { eventID: expect.any(String) }]]);
  const told = JSON.stringify(window.fbq.mock.calls);
  [...Object.values(TYPED), 'Asha', '9822041377'].forEach((v) => expect(told).not.toContain(v));
  view.unmount();
  expect(window.localStorage.getItem(DRAFT_KEY)).toBeNull();
});

test('answers and step come back after a reload; an old draft is dropped', () => {
  const first = render(<AdsPartnerPage />);
  you(); press(); proof(); tick('noad', 'yes');
  first.unmount(); // a reload: what was not yet written is written as the page goes
  const second = render(<AdsPartnerPage />);
  atStep(2);
  expect(el('name')).toHaveValue(TYPED.name);
  expect(el('library')).toHaveValue(TYPED.library);
  expect(document.querySelector('input[name="noad"]')).toBeChecked();
  expect(document.querySelector('input[name="clinics"][value="3 to 10"]')).toBeChecked();
  second.unmount();
  const old = JSON.parse(window.localStorage.getItem(DRAFT_KEY));
  window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...old, at: Date.now() - 8 * 86400000 }));
  render(<AdsPartnerPage />);
  atStep(1);
  expect(el('name')).toHaveValue('');
});

test('a browser with no storage still works', () => {
  const blocked = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
  const read = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  render(<AdsPartnerPage />);
  you(); press();
  atStep(2);
  blocked.mockRestore(); read.mockRestore();
});

test.each([
  ['an error', () => Promise.reject(new Error('offline')), P.failed],
  ['a refusal', async () => ({ json: async () => ({ success: false, blocked: true, error: 'We cannot take this.' }) }), 'We cannot take this.'],
])('%s: says so, keeps what was typed, no event, can send again', async (_, answer, words) => {
  global.fetch = jest.fn(answer);
  render(<AdsPartnerPage />);
  through(); press(P.send);
  expect(await screen.findByText(words)).toBeInTheDocument();
  expect(el('test')).toHaveValue(TYPED.test);
  expect(window.fbq).not.toHaveBeenCalled();
  press(P.send);
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  await screen.findByText(words);
});

test('no double send', async () => {
  let answer;
  global.fetch = jest.fn(() => new Promise((r) => { answer = r; }));
  render(<AdsPartnerPage />);
  through(); press(P.send);
  const sending = button(P.sending);
  expect(sending).toBeDisabled();
  expect(button(P.back)).toBeDisabled();
  fireEvent.click(sending);
  fireEvent.submit(sending.closest('form'));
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
  through(); press(P.send);
  await screen.findByRole('status');
  expect(heard).not.toHaveBeenCalled();
  document.removeEventListener('click', heard, true);
  document.removeEventListener('submit', heard, true);
});
