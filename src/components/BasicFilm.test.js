import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BasicFilm from './BasicFilm';
import { FILM } from '../data/basicStart';
import { AGAIN_MS, OPTIN_URL, remember } from '../lib/basicFilmOptin';
import { GATE_JS, SEEN_KEY } from '../lib/basicFilmGate';

/** The opt-in before the film on /basic (owner, 27 Dec 2026). */
const BEACON_URL = 'https://bm.aumyai.com/api/v1/public/vsl/progress';
const REF = 'AbCdEfGhIjKlMnOpQrStUv';
const LINK_REF = 'ZyXwVuTsRqPoNmLkJiHgFe';
const realLocation = window.location;

let played;
let answers; // what our server says to the next tries; after them it says yes
const yes = (ref = REF) => ({ ok: true, status: 200, json: async () => ({ success: true, data: { ref, first_name: 'Asha' } }) });
const no = (status) => ({ ok: false, status, json: async () => ({ success: false, error: { field: 'phone' } }) });
const calls = (url) => window.fetch.mock.calls.filter((c) => c[0] === url).map((c) => ({ ...c[1], body: JSON.parse(c[1].body) }));
const optIns = () => calls(OPTIN_URL);
const beacons = () => calls(BEACON_URL);

const visit = (search = '') => {
  delete window.location;
  window.location = { search, hostname: 'aumai.co.in', origin: 'https://aumai.co.in', pathname: '/basic', href: `https://aumai.co.in/basic${search}` };
};
const film = () => screen.getByLabelText(FILM.name);
const button = () => screen.getByRole('button', { name: 'Watch the film' });
const type = (name, phone) => {
  fireEvent.input(screen.getByLabelText('Your name'), { target: { value: name } });
  fireEvent.input(screen.getByLabelText('WhatsApp number'), { target: { value: phone } });
};
const settle = (ms = 0) => act(async () => { jest.advanceTimersByTime(ms); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });

beforeEach(() => {
  jest.useFakeTimers();
  visit();
  remember(null); // the page view before this one
  window.localStorage.clear();
  window.sessionStorage.clear();
  document.documentElement.className = '';
  window.fbq = jest.fn();
  window.Request = function Request() {};
  if (!window.crypto) window.crypto = { getRandomValues: (a) => a.map((_, i) => { a[i] = (i * 37 + 11) % 256; return a[i]; }) };
  played = [];
  answers = [];
  window.fetch = jest.fn((url) => { played.push(url === OPTIN_URL ? 'sent' : 'beacon'); const a = url === OPTIN_URL ? answers.shift() || yes() : { ok: true, status: 204 }; return a instanceof Error ? Promise.reject(a) : Promise.resolve(a); });
  window.HTMLMediaElement.prototype.play = jest.fn(function play() { played.push('play'); this.dispatchEvent(new Event('play')); return Promise.resolve(); });
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});
afterEach(() => { window.dispatchEvent(new Event('online')); window.location = realLocation; jest.useRealTimers(); });

describe('somebody new', () => {
  test('the approved words, and no way past the form to the film', () => {
    render(<BasicFilm optin />);
    expect(screen.getByText('See how Aumy runs a small clinic. 6-minute film.')).toBeInTheDocument();
    expect(screen.getByRole('form', { name: 'See how Aumy runs a small clinic. 6-minute film.' })).toHaveTextContent(
      /We will send you the film and may message you about Aumy Basic on WhatsApp\. Reply STOP any time\. Privacy$/);
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByLabelText('Your name')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('WhatsApp number')).toHaveAttribute('inputmode', 'tel');
    expect(film()).not.toHaveAttribute('controls');
  });

  test('the film starts in the tap itself, before anything is sent; the opt-in goes beside it, once', async () => {
    visit('?utm_source=ig&utm_content=BASIC%20-%2001&fbclid=IwAR0abc');
    render(<BasicFilm optin />);
    type(' Dr Asha Rao ', '98220 41377');
    fireEvent.click(button());
    expect(played[0]).toBe('play'); // no wait for anything: this is the same tap
    expect(film()).toHaveAttribute('controls');
    expect(film().muted).toBe(false);
    expect(film()).toHaveFocus();
    expect(screen.queryByRole('button')).toBeNull();
    await settle(120000);
    expect(optIns()).toHaveLength(1);
    expect(optIns()[0]).toMatchObject({ method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain' } });
    expect(optIns()[0].body).toEqual({
      name: 'Dr Asha Rao', phone: '98220 41377', bf_trap: '', session_id: expect.stringMatching(/^[A-Za-z0-9_-]{16,64}$/),
      ad: { utm_source: 'ig', utm_content: 'BASIC - 01', fbclid: 'IwAR0abc' },
    });
  });

  test('our server is down: the film plays, and the page tries again quietly until it is saved', async () => {
    answers = [new Error('down'), no(503), no(429)];
    render(<BasicFilm optin />);
    type('Asha', '+91 98220 41377');
    fireEvent.click(button());
    expect(played[0]).toBe('play');
    await settle();
    expect(window.localStorage.getItem(SEEN_KEY)).toBeNull();
    expect(film()).toHaveAttribute('controls');
    expect(screen.queryByRole('alert')).toBeNull();
    await settle(AGAIN_MS[0]);
    await settle(AGAIN_MS[1]);
    expect(optIns()).toHaveLength(3);
    await settle(AGAIN_MS[2]);
    expect(optIns()).toHaveLength(4);
    expect(new Set(optIns().map((o) => JSON.stringify(o.body))).size).toBe(1);
    expect(JSON.parse(window.localStorage.getItem(SEEN_KEY))).toEqual({ ref: REF, at: expect.any(String) });
    await settle(600000);
    expect(optIns()).toHaveLength(4);
  });

  test('a server that never answers holds nothing up, and closing the page sends it once more', async () => {
    window.fetch.mockImplementation(() => new Promise(() => undefined));
    render(<BasicFilm optin />);
    type('Asha', '9822041377');
    fireEvent.click(button());
    expect(played[0]).toBe('play');
    expect(optIns()).toHaveLength(1);
    fireEvent(window, new Event('pagehide'));
    expect(optIns()).toHaveLength(2);
    expect(optIns()[1].keepalive).toBe(true);
    window.fetch.mockImplementation(() => Promise.resolve(yes()));
  });

  test('the server refuses what was typed: not sent again, and asked again next time', async () => {
    answers = [no(400)];
    render(<BasicFilm optin />);
    type('Asha', '9822041377');
    fireEvent.click(button());
    await settle(600000);
    expect(optIns()).toHaveLength(1);
    expect(window.localStorage.getItem(SEEN_KEY)).toBeNull();
  });

  test('a mistake is said under its field, the film waits and nothing is sent', () => {
    render(<BasicFilm optin />);
    fireEvent.click(button());
    const name = screen.getByLabelText('Your name');
    const phone = screen.getByLabelText('WhatsApp number');
    expect(name).toHaveAccessibleDescription('Please type your name.');
    expect(phone).toHaveAccessibleDescription('Please type your 10-digit WhatsApp number, for example 98220 41377.');
    expect(name).toHaveFocus();
    type('Asha', '98220');
    expect(name).toBeValid();
    expect(name).toHaveAccessibleDescription('');
    fireEvent.click(button());
    expect(phone).toHaveFocus();
    expect(phone).toHaveAttribute('aria-invalid', 'true');
    expect(played).toEqual([]);
    ['Test', '12345', 'Asha 2'].forEach((n) => { type(n, '9822041377'); fireEvent.click(button()); expect(played).toEqual([]); });
    type('Dr. Asha-Mary D\'Souza', '+971 50 123 4567');
    fireEvent.click(button());
    expect(played[0]).toBe('play');
  });

  test('our pixel hears that somebody opted in and nothing about who; the browser keeps the reference only', async () => {
    render(<BasicFilm optin />);
    type('Asha Rao', '9822041377');
    fireEvent.click(button());
    await settle(20000);
    expect(window.fbq).toHaveBeenCalledWith('trackCustom', 'BasicOptIn', { content_name: 'aumy_basic' }, { eventID: expect.stringMatching(/^basicoptin_\d+_[a-z0-9]+$/) });
    const told = JSON.stringify(window.fbq.mock.calls) + JSON.stringify({ ...window.localStorage }) + JSON.stringify({ ...window.sessionStorage }) + window.location.href;
    expect(told).not.toMatch(/asha|rao|98220|41377/i);
    expect(JSON.stringify(window.fbq.mock.calls)).not.toMatch(/VslWatch|"Lead"|CompleteRegistration|FunnelFormSubmitted/);
  });

  test('a pixel that comes late still hears it, once', async () => {
    delete window.fbq;
    render(<BasicFilm optin />);
    type('Asha', '9822041377');
    fireEvent.click(button());
    window.fbq = jest.fn();
    await settle(30000);
    expect(window.fbq.mock.calls.filter((c) => c[1] === 'BasicOptIn')).toHaveLength(1);
  });

  test('a tap in the form never reaches the tag and the pixel, which read forms from `document`; other taps do', () => {
    const heard = jest.fn();
    document.addEventListener('click', heard, true);
    document.addEventListener('submit', heard, true);
    render(<><BasicFilm optin /><a href="#x">Another link</a></>);
    type('Asha', '9822041377');
    fireEvent.click(screen.getByLabelText('Your name'));
    fireEvent.click(button());
    expect(played[0]).toBe('play');
    expect(heard).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: 'Another link' }));
    expect(heard).toHaveBeenCalledTimes(1);
    document.removeEventListener('click', heard, true);
    document.removeEventListener('submit', heard, true);
  });

  test('the download bar is away over the form\'s button, and near a form somebody has begun; else it is there', () => {
    let tell;
    window.IntersectionObserver = class { constructor(f) { tell = f; this.seen = []; } observe(el) { this.seen.push(el); window.lastIo = this; } disconnect() { this.seen = []; } };
    const { unmount } = render(<BasicFilm optin />);
    const [whole, end] = window.lastIo.seen;
    const see = (form, button) => act(() => tell([{ target: whole, isIntersecting: form }, { target: end, isIntersecting: button }]));
    const away = () => document.documentElement.classList.contains('bs-asking');
    see(true, false);
    expect(away()).toBe(false); // the top of the form only: the bar stays
    see(true, true);
    expect(away()).toBe(true);
    see(true, false);
    fireEvent.focusIn(screen.getByLabelText('Your name'));
    expect(away()).toBe(true); // begun: under a filled field the bar would pass for the form's button
    see(false, false);
    expect(away()).toBe(false);
    unmount();
    expect(away()).toBe(false);
    delete window.IntersectionObserver;
    delete window.lastIo;
  });

  test('the field no person can see goes along as it is', async () => {
    render(<BasicFilm optin />);
    const trap = screen.getAllByRole('textbox', { hidden: true }).find((i) => i.name === 'bf_trap');
    expect(trap).toHaveAttribute('tabindex', '-1');
    expect(screen.getAllByRole('textbox')).toHaveLength(2); // out of a screen reader's way
    fireEvent.input(trap, { target: { value: 'http://spam.example' } });
    type('Asha', '9822041377');
    fireEvent.click(button());
    expect(optIns()[0].body.bf_trap).toBe('http://spam.example');
  });
});

describe('who watched how much', () => {
  const watchTo = (from, to) => { for (let s = from; s <= to; s++) { film().currentTime = s; fireEvent.timeUpdate(film()); } };
  const running = () => {
    Object.defineProperty(film(), 'paused', { value: false, configurable: true });
    Object.defineProperty(film(), 'duration', { value: 390.83, configurable: true });
  };

  test('the seconds go to Business Manager as the Basic film, with the opt-in\'s session and then the person\'s reference', async () => {
    render(<BasicFilm optin />);
    running();
    type('Asha', '9822041377');
    fireEvent.click(button());
    const first = beacons()[0].body;
    expect(first).toMatchObject({ page: 'basic', lang: 'english', ref: null, length_s: 390.8 });
    expect(first.session_id).toBe(optIns()[0].body.session_id);
    expect(first).not.toHaveProperty('fbp');
    await settle();
    watchTo(0, 12);
    await settle(15000);
    const next = beacons()[beacons().length - 1].body;
    expect(next).toMatchObject({ page: 'basic', ref: REF, session_id: first.session_id, watched_s: 13 });
    expect(window.sessionStorage.getItem('aumy_vsl_session')).toBeNull(); // the home film's session is another one
  });

  test('a preview or a laptop build sends no seconds', () => {
    window.location.hostname = 'localhost';
    render(<BasicFilm optin />);
    type('Asha', '9822041377');
    fireEvent.click(button());
    expect(beacons()).toHaveLength(0);
  });
});

describe('somebody who opted in before', () => {
  const plain = async (ref) => {
    render(<BasicFilm optin />);
    expect(screen.queryByRole('textbox')).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: `${FILM.play}: ${FILM.name}` }));
    expect(played[0]).toBe('play');
    await settle(20000);
    expect(optIns()).toHaveLength(0);
    expect(beacons()[0].body).toMatchObject({ page: 'basic', ref });
    expect(window.fbq).not.toHaveBeenCalledWith('trackCustom', 'BasicOptIn', expect.anything(), expect.anything());
  };

  test('in this browser: the film straight away, and their seconds on their name', async () => {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify({ ref: REF, at: '2026-12-27T10:00:00Z' }));
    await plain(REF);
  });

  test('from the link in our WhatsApp message: the film straight away; the link\'s person counts, also with a full stop behind it', async () => {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify({ ref: REF, at: '2026-12-27T10:00:00Z' }));
    visit(`?r=${LINK_REF}.`);
    await plain(LINK_REF);
  });

  test('a number we keep private has no reference: the film straight away all the same, seconds without a name', async () => {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify({ ref: null, at: '2026-12-27T10:00:00Z' }));
    await plain(null);
  });

  test('a link with something else in ?r= is somebody new', () => {
    visit('?r=hello');
    render(<BasicFilm optin />);
    expect(screen.getAllByRole('textbox')).toHaveLength(2);
  });
});

describe('before the page\'s code is here', () => {
  const runGate = () => { new Function('localStorage', GATE_JS)(window.localStorage); }; // eslint-disable-line no-new-func

  test('the form is hidden before the first paint for who opted in or comes from our message, and for nobody else', () => {
    runGate();
    expect(document.documentElement).not.toHaveClass('bs-seen');
    window.localStorage.setItem(SEEN_KEY, JSON.stringify({ ref: REF }));
    runGate();
    expect(document.documentElement).toHaveClass('bs-seen');
  });

  test('typed and tapped before the code arrived: nothing is lost, and the film starts when it does', async () => {
    const errors = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    runGate();
    const box = document.body.appendChild(document.createElement('div'));
    box.innerHTML = renderToString(<BasicFilm optin />);
    type('Asha', '9822041377');
    fireEvent.click(button());
    expect(played).toEqual([]);
    let root;
    await act(async () => { root = hydrateRoot(box, <BasicFilm optin />); });
    expect(played[0]).toBe('play');
    expect(optIns()[0].body).toMatchObject({ name: 'Asha', phone: '9822041377' });
    expect(errors).not.toHaveBeenCalled(); // the built page and the first drawing are the same
    act(() => root.unmount());
    box.remove();
    errors.mockRestore();
  });
});

// The page hands over another film when its offer changes (src/pages/BasicStart.js): before Play the new one, after Play the same.
test('the film follows the page until it is played, then plays on', () => {
  const cut = (name, minutes) => ({ src720: `https://films/${name}-720.mp4`, src1080: `https://films/${name}-1080.mp4`, poster: `https://films/${name}.jpg`, note: null, minutes });
  remember({ ref: REF, first_name: 'Asha' });
  const { rerender } = render(<BasicFilm optin film={cut('a', 6)} />);
  rerender(<BasicFilm optin film={cut('b', 5)} />);
  expect(film()).toHaveAttribute('poster', 'https://films/b.jpg');
  fireEvent.click(screen.getByRole('link'));
  expect(film().src).toMatch(/^https:\/\/films\/b-(720|1080)\.mp4$/);
  rerender(<BasicFilm optin film={cut('a', 6)} />);
  expect(film().src).toMatch(/films\/b-/);
});

test('the form says how long the film of the page is', () => {
  render(<BasicFilm optin film={{ src720: 'https://films/b-720.mp4', note: null, minutes: 5 }} />);
  expect(screen.getByText('See how Aumy runs a small clinic. 5-minute film.')).toBeInTheDocument();
});

test('today there is no form before the film: one tap on Play starts it', () => {
  render(<BasicFilm film={{ src720: 'https://films/b-720.mp4', note: null, minutes: 7 }} />);
  expect(screen.queryByRole('form')).toBeNull();
  expect(screen.queryByRole('textbox')).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: /^Watch the film/ }));
  expect(film().src).toMatch(/films\/b-720\.mp4$/);
  expect(window.HTMLMediaElement.prototype.play).toHaveBeenCalled();
});
