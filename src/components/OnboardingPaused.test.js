import React from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from '../App';
import BasicStart from '../pages/BasicStart';

// "New onboardings are paused" (owner, 29 Dec 2026), as it is once the switch is ON. The switch as shipped, off:
// OnboardingPaused.off.test.js.
jest.mock('../data/onboardingPaused', () => {
  const real = jest.requireActual('../data/onboardingPaused');
  return { ...real, ONBOARDING_PAUSED: true, showsBanner: (path) => !real.NO_BANNER.test(path) };
});
const TEXT = 'Due to higher demand than expected, we are pausing all new onboardings until further notice.';

const beacons = [];
const readBlob = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsText(b); });
const at = (path) => { window.history.pushState({}, '', path); return render(<App />); };
const ok = (body = { success: true }, status = 200) => ({ ok: status < 400, status, json: async () => body });
const waitlistCalls = () => global.fetch.mock.calls.filter(([u]) => String(u).endsWith('/api/aumai/waitlist'));
let answer; // what the site backend says to the form

beforeEach(() => {
  beacons.length = 0;
  window.scrollTo = jest.fn();
  window.fbq = jest.fn();
  window.localStorage.clear();
  Object.defineProperty(window, 'crypto', { value: { randomUUID: () => 'test-id' }, configurable: true }); // jsdom has none; every browser does
  window.navigator.sendBeacon = jest.fn((url, blob) => { beacons.push([url, blob]); return true; });
  answer = async () => ok();
  global.fetch = jest.fn((url) => (String(url).endsWith('/api/aumai/waitlist') ? answer() : Promise.reject(new Error('offline'))));
});

const openForm = () => {
  fireEvent.click(screen.getByRole('link', { name: 'Join the waitlist' }));
  return screen.getByRole('dialog', { name: 'Join the Aumy waitlist' });
};
const fill = (box) => {
  const put = (name, value) => fireEvent.change(within(box).getByRole(name === 'Number of chairs' ? 'combobox' : 'textbox', { name }), { target: { value } });
  put('Your name', 'Dr Test');
  fireEvent.change(box.querySelector('input[type="tel"]'), { target: { value: '98765 43210' } });
  put('Clinic name', 'Test Dental');
  put('City', 'Pune');
  put('Number of chairs', '3+');
};
const press = (box) => fireEvent.submit(box.querySelector('form'));

test.each(['/', '/pricing', '/services', '/contact', '/growth', '/basic', '/app', '/no-such-page'])('%s: the banner is the first thing on the page, once, above the menu', (path) => {
  const { container } = at(path);
  const bars = container.querySelectorAll('.op-bar');
  expect(bars).toHaveLength(1);
  expect(container.querySelector('.App').firstElementChild).toBe(bars[0]);
  expect(bars[0].querySelector('.op-text')).toHaveTextContent(TEXT);
  expect(within(bars[0]).getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')])).toEqual([['Join the waitlist', '/waitlist']]);
  expect(within(bars[0]).queryByRole('button')).toBeNull(); // nothing closes it
});

test.each(['/masterclass/sign-in', '/masterclass/my', '/masterclass-admin', '/scorecard-admin', '/aumaianalytics', '/dabbewaala'])('%s: no banner', (path) => {
  const { container } = at(path);
  expect(container.querySelector('.op-bar')).toBeNull();
  expect(container.textContent).not.toContain('pausing all new onboardings');
});

test('/basic arrives from the server with the banner already in it', () => {
  const html = renderToString(<BasicStart />);
  expect(html.startsWith('<div class="op-bar"')).toBe(true);
  expect(html).toContain(TEXT);
  expect(html).toContain('<a href="/waitlist" class="op-button"');
});

test('the start and call buttons of the pages are untouched', () => {
  const home = at('/');
  expect(screen.getAllByRole('link', { name: /Book a call with Jayesh/ }).length).toBeGreaterThan(1); // the menu and the page
  home.unmount();
  const pricing = at('/pricing');
  expect([...pricing.container.querySelectorAll('.pr-plan-btn')].map((a) => a.textContent)).toEqual(expect.arrayContaining(['Download the app', 'Book a call with Jayesh']));
});

test('the Skin and Hair banner is gone; its quiet line above the footer still opens its own form', () => {
  const { container } = at('/');
  expect(container.textContent).not.toContain('Aumy is coming to Skin and Hair Clinics.');
  const line = container.querySelector('.wl-line');
  expect(line).toHaveTextContent('Run a Skin and Hair Clinic? Aumy is coming to you. Join the waitlist.');
  fireEvent.click(within(line).getByRole('button', { name: 'Join the waitlist' }));
  const box = screen.getByRole('dialog', { name: 'Skin and Hair Clinics waitlist' });
  expect(within(box).getByRole('combobox', { name: 'Clinic type' })).toBeInTheDocument();
});

test('one press sends one entry with everything the team needs, says thank you, and tells no ad network', async () => {
  let release;
  answer = () => new Promise((r) => { release = () => r(ok()); });
  at('/services');
  const box = openForm();
  expect(box.querySelector('form').className).not.toMatch(/ch-audit-form|contact-form/); // BM counts those two as a Lead
  expect(box.querySelector('a[href*="wa.me"]')).toBeNull();
  fill(box);
  press(box); press(box); press(box);
  expect(within(box).getByRole('button', { name: 'Sending…' })).toBeDisabled();
  expect(waitlistCalls()).toHaveLength(1);
  expect(JSON.parse(waitlistCalls()[0][1].body)).toEqual({
    name: 'Dr Test', whatsapp: '98765 43210', whatsapp_country: 'IN', clinic: 'Test Dental', city: 'Pune', chairs: '3+', clinic_type: 'dental', page: '/services',
  });
  await act(async () => { release(); });
  const thanks = await screen.findByRole('status');
  expect(thanks).toHaveTextContent('You are on the waitlist. We will message you when we open again.');
  expect(thanks).toHaveFocus();
  expect(window.fbq).not.toHaveBeenCalled();
  const events = (await Promise.all(beacons.filter(([u]) => /\/event$/.test(u)).map(([, b]) => readBlob(b)))).map((t) => JSON.parse(t));
  expect(events.map((e) => [e.event, e.field])).toEqual([['form_open', 'waitlist'], ['submit_attempt', 'waitlist']]);
});

test.each([
  ['no connection', async () => { throw new Error('down'); }, 'That did not go through. Please try again, or WhatsApp us on 80071 89868.'],
  ['a server fault', async () => ok({}, 500), 'That did not go through. Please try again, or WhatsApp us on 80071 89868.'],
  ['a refused number', async () => ok({ error: 'Please check the WhatsApp number.' }, 400), 'Please check the WhatsApp number.'],
])('%s: says what to do, keeps what was typed (also after closing), and the next press goes through', async (_n, fail, words) => {
  answer = fail;
  at('/');
  let box = openForm();
  fill(box);
  press(box);
  expect(await within(box).findByRole('alert')).toHaveTextContent(words);
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
  box = openForm();
  expect(within(box).getByRole('textbox', { name: 'Your name' })).toHaveValue('Dr Test');
  expect(box.querySelector('input[type="tel"]')).toHaveValue('98765 43210');
  expect(within(box).getByRole('combobox', { name: 'Number of chairs' })).toHaveValue('3+');
  answer = async () => ok();
  press(box);
  expect(await screen.findByRole('status')).toHaveTextContent('You are on the waitlist.');
});

test('keyboard: the window takes the focus, keeps it, and gives it back to the button', async () => {
  at('/');
  const box = openForm();
  const close = within(box).getByRole('button', { name: 'Close' });
  const send = within(box).getByRole('button', { name: 'Join the waitlist' });
  expect(within(box).getByRole('textbox', { name: 'Your name' })).toHaveFocus();
  send.focus();
  fireEvent.keyDown(send, { key: 'Tab' });
  expect(close).toHaveFocus();
  fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
  expect(send).toHaveFocus();
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(screen.getByRole('link', { name: 'Join the waitlist' })).toHaveFocus());
});

test('the button is a real link: a click for a new tab is left to the browser', () => {
  at('/');
  const link = screen.getByRole('link', { name: 'Join the waitlist' });
  const stop = (e) => e.preventDefault(); // jsdom cannot follow a link
  window.addEventListener('click', stop);
  fireEvent.click(link, { ctrlKey: true });
  window.removeEventListener('click', stop);
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('/waitlist: the same form as a page, the banner without a second button, its own title', async () => {
  const { container } = at('/waitlist');
  expect(container.querySelector('.op-bar')).toHaveTextContent(TEXT);
  expect(container.querySelector('.op-button')).toBeNull();
  expect(screen.getByRole('heading', { level: 1, name: 'Join the Aumy waitlist' })).toBeInTheDocument();
  expect(document.title).toBe('Join the Aumy waitlist | AUM AI');
  const box = container.querySelector('.op-card');
  expect(within(box).getByRole('combobox', { name: 'Number of chairs' })).toHaveTextContent('Choose one123 or moreOpening soon');
  fill(box);
  press(box);
  expect(await screen.findByRole('status')).toHaveTextContent('You are on the waitlist.');
  expect(JSON.parse(waitlistCalls()[0][1].body)).toMatchObject({ page: '/waitlist', clinic_type: 'dental' });
});

test('the words: no price, no date, no promise of a place', () => {
  const words = JSON.stringify({ ...require('../data/onboardingPaused'), default: null });
  expect(words).not.toMatch(/₹|\bRs\b|lakh|January|February|2027|soon as|first in line|priority|guarantee|free/i);
});
