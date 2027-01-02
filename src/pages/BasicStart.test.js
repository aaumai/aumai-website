import React from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import BasicStart from './BasicStart';
import { GET, KNOW, GROW, NEEDS, PLACE, SETUP_CALL, STEPS, STORE_TAPS, freeWords } from '../data/basicStart';

jest.mock('../components/BasicOffer', () => ({ useBasicOffer: () => ({ free: { days: 30, start_within_days: 7, approval_minor: 100, nothing_to_pay: true, sign_up_by: '2027-01-31' } }) })); // drawn with the first month free; the page without it, as it is since 30 Dec 2026: BasicStart.offer.test.js

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const PLAY = 'https://play.google.com/store/apps/details?id=co.aumai.ehr';
const APP_STORE = 'https://apps.apple.com/in/app/aumy/id6780580041';
const SIGNUP = 'https://aumy.aumai.co.in/signup?plan=basic';
const APP_LINE = 'Download, sign up and set up your clinic in the app.';
const WEB_LINE = 'Sign up here, then download the app on Android or iPhone.';
const REOPEN = 'On iPhone: after installing, close the app and open it once more to see Sign up.';
const HELP = 'Need help setting up? Message us on WhatsApp';
const BROWSER = 'Sign up in your browser instead';
const CALL = 'Stuck anywhere? Book a free call with the Aumy team.';
const CALL_URL = 'https://calendar.app.google/tecaeebTBEWSoJnV7';

const realLocation = window.location;
let lastClick; // how React left the last click: jsdom cannot follow a link, so the test stops it afterwards
const watchClick = (e) => { lastClick = { prevented: e.defaultPrevented }; e.preventDefault(); };

function on(userAgent, search = '') {
  Object.defineProperty(window.navigator, 'userAgent', { value: userAgent, configurable: true });
  Object.defineProperty(window.navigator, 'maxTouchPoints', { value: /Windows/.test(userAgent) ? 0 : 5, configurable: true });
  delete window.location;
  window.location = { search, origin: 'https://aumai.co.in', pathname: '/basic', href: `https://aumai.co.in/basic${search}`, assign: jest.fn() };
}

beforeEach(() => {
  window.fbq = jest.fn();
  window.scrollTo = jest.fn();
  window.localStorage.clear();
  window.sessionStorage.clear();
  lastClick = null;
  document.addEventListener('click', watchClick);
});
afterEach(() => {
  document.removeEventListener('click', watchClick);
  window.location = realLocation;
  jest.useRealTimers();
});

const tapEvent = (to, place) => ['trackCustom', 'BasicStartTap', { content_name: 'aumy_basic', to, place }, { eventID: expect.stringMatching(/^basictap_\d+_[a-z0-9]+$/) }];
// The page's own main buttons; the menu's button (since 28 Dec 2026) has tests of its own.
const buttons = (name) => screen.getAllByRole('link', { name }).filter((a) => a.classList.contains('bs-cta'));
const menu = () => screen.getByRole('navigation', { name: 'Main' });

describe('the page as it arrives, before it knows the device', () => {
  const html = renderToString(<BasicStart />).replace(/<!-- -->/g, ''); // React's marks between two pieces of text

  test('the main button is a real link to the browser sign-up, and there is no form on the page', () => {
    expect(html).toContain(`<a href="${SIGNUP}" class="ch-btn bs-cta">Start with Aumy Basic</a>`);
    expect(html).toContain(WEB_LINE);
    expect(html).toContain(`<a href="https://wa.me/918007189868">${HELP}</a>`);
    expect(html).not.toContain('<form');
    expect(html).not.toContain('A few details here');
    expect(html).not.toContain(REOPEN);
  });

  test('"What you get with Aumy Basic" is in it, all ten, above the offer and before the steps', () => {
    expect(GET.items).toHaveLength(10); // two more since 28 Dec 2026: advised treatment, check-ups (BASIC_MORE_FOLLOW_UPS)
    expect(html).toContain('<h2 class="bs-h">What you get with Aumy Basic</h2>');
    expect(html).toContain('One app for your whole clinic, and an AI receptionist that answers for you.');
    const text = html.replace(/&#x27;/g, "'");
    GET.items.forEach((g) => { expect(text).toContain(`<h3>${g.title}</h3><p>${g.text}</p>`); });
    expect(html.indexOf('What you get with Aumy Basic')).toBeGreaterThan(html.indexOf('bs-hero'));
    expect(html.indexOf('What you get with Aumy Basic')).toBeLessThan(html.indexOf('bs-offer'));
    expect(html.indexOf('bs-offer')).toBeLessThan(html.indexOf('bs-steps'));
  });

  test('"Good to know before you start" says what the film says, between the list and the offer', () => {
    expect(KNOW.items).toHaveLength(8);
    expect(html).toContain('<h2 class="bs-h">Good to know before you start</h2>');
    const text = html.replace(/&#x27;/g, "'");
    KNOW.items.map((k) => (k.decide ? freeWords({ days: 30, start_within_days: 7, approval_minor: 100, nothing_to_pay: true }).know : k)).forEach((k) => { expect(text).toContain(`<h3>${k.title}</h3><p>${k.text}</p>`); });
    expect(html.indexOf('Good to know before you start')).toBeGreaterThan(html.indexOf('What you get with Aumy Basic'));
    expect(html.indexOf('Good to know before you start')).toBeLessThan(html.indexOf('bs-offer'));
    // The first month is free in place of the 30-day refund (owner, 27 Dec 2026), in the words of the film.
    expect(text).toContain('Use Aumy in your clinic for one full month. If it is not for you, you do not pay.');
    expect(text).not.toMatch(/refund what you paid|30 days to decide/);
    expect(text).toContain('any number of users, on any number of devices');
    expect(text).toContain('our team does it for you, in a day');
    // Aumy is never "software" here; "your old software" in the records line is the clinic's old one.
    const ours = JSON.stringify(KNOW).replace('from your old software', '');
    expect(ours).not.toMatch(/software|\bPMS\b|chatbot|\bfree\b|\btrial\b/i);
    expect(GROW.lead).toBe('You never have to change apps again.');
  });

  test('the first month is free, the money is exact, and nothing counts places, promises or says trial', () => {
    expect(html).toContain('<strong>The first month is free.</strong> After that, ₹6,740 a month + GST.<span class="bs-by">Sign up by 31 January.</span></p>');
    expect(html).toContain('<h2>The first month is free.</h2>');
    const words = html.replace(/<[^>]+>/g, ' ');
    expect(words).toContain('You pay nothing when you sign up.');
    expect(words).toContain('After your free month, Aumy Basic is ₹7,953.20 a month: ₹6,740 + 18% GST. Nothing is taken by itself');
    expect(words).toContain('Your free month begins');
    expect(words).not.toMatch(/₹1(?![,\d])/);
    expect(words).not.toContain(STEPS.items[1].title); // "Pay for your first month"
    expect(words.replace('The ₹5,000 offer for the first 25 clinics is over.', '')).not.toMatch(/\btrial\b|guarantee|first 25|5,000|for life|pay half|10,000|places? (left|taken)|\d+ (places?|clinics?) (left|taken)/i);
    // The list says "app". (One older line elsewhere on the page still says "software": the offer's, about another software.)
    expect(JSON.stringify(GET)).not.toMatch(/software|\bPMS\b|chatbot/i);
  });
});

// Owner, 2 Jan 2027: "make sure that customers are aware that we need to get on a 15 minutes call to connect their whatsapp to our
// platform for ai receptionist".
test('the page says before the sign-up, and again in the steps, that the WhatsApp is connected on a short call; no other length stands on it', () => {
  const LINE = 'One short call: we connect your WhatsApp to the AI receptionist together, in 15 minutes. Free.';
  expect(SETUP_CALL.line).toBe(LINE);
  expect(STEPS.items.map((x) => x.title)).toEqual(['Sign up', 'Pay for your first month', 'Connect your WhatsApp with us', 'Switch Aumy on']);
  const { container } = render(<BasicStart />);
  expect(screen.getAllByText(LINE)).toHaveLength(2);
  expect(container.textContent).not.toMatch(/30.minute/);
});

// Owner, 30 Dec 2026: "if they are stuck anywhere they can book a free setup call with Aumy team".
describe('the free setup call', () => {
  test.each([['an Android phone', ANDROID], ['an iPhone', IPHONE], ['a computer', WINDOWS]])('%s: a quiet link right after "Need help setting up?", never a second filled button', (_name, agent) => {
    on(agent);
    render(<BasicStart />);
    const call = screen.getByRole('link', { name: CALL });
    expect(call).toHaveAttribute('href', CALL_URL);
    expect(call).not.toHaveClass('ch-btn');
    expect(call.previousElementSibling).toHaveTextContent(HELP);
    expect(call.compareDocumentPosition(screen.getAllByRole('link').filter((a) => a.classList.contains('bs-cta'))[0])).toBe(Node.DOCUMENT_POSITION_PRECEDING);
    fireEvent.click(call);
    expect(window.fbq).not.toHaveBeenCalled(); // not a tap that starts
  });
  test('moving old data and training the staff are still our paid work, never this call', () => {
    expect(NEEDS.callText.data).toContain('for a one-time setup fee');
    expect(NEEDS.trainingCall).toBe('Want our team to train them? Book a call');
    expect(JSON.stringify([NEEDS, KNOW, STEPS])).not.toMatch(/setup call|calendar\.app\.google/);
  });
});

test('the words of the closed form have the price of today, and nothing for life', () => {
  expect(PLACE.done).toBe('Aumy Basic for ₹6,740 a month + GST. We will WhatsApp you as soon as sign-up opens, so you can start.');
  expect(NEEDS.still).toBe('Your place for Aumy Basic is saved too.');
});

describe('an Android phone', () => {
  beforeEach(() => on(ANDROID, '?fbclid=IwAR0abc&utm_source=ig'));

  test('every main button opens Google Play, with the click id in the referrer', () => {
    render(<BasicStart />);
    const all = buttons('Download Aumy on Google Play');
    expect(all).toHaveLength(4); // under the film, after the list, the last section, the bar at the foot of the screen
    all.forEach((a) => expect(a).toHaveAttribute('href', `${PLAY}&referrer=${encodeURIComponent('utm_source=aumai_basic&utm_medium=web&fbclid=IwAR0abc')}`));
    expect(screen.getAllByText(APP_LINE)).toHaveLength(3);
    expect(screen.queryByText(REOPEN)).toBeNull();
    expect(screen.queryByText(WEB_LINE)).toBeNull();
    expect(screen.queryByRole('link', { name: 'Start with Aumy Basic' })).toBeNull();
    expect(screen.queryAllByRole('textbox')).toHaveLength(0); // no form anywhere (BASIC_FILM_OPTIN is off)
    expect(screen.queryAllByRole('button').map((b) => b.getAttribute('aria-label'))).toEqual(['Toggle navigation menu']);
  });

  test("the site's menu is on top: its links leave the page, its button does what the main button does", () => {
    render(<BasicStart />);
    const links = within(menu()).getAllByRole('link');
    expect(links.map((a) => [a.textContent, a.getAttribute('href')]).slice(0, 4)).toEqual([
      ['Pricing', '/pricing'], ['Services', '/services'], ['Contact', '/contact'], ['Log in', 'https://aumy.aumai.co.in/login'],
    ]);
    expect(links).toHaveLength(5);
    expect(links[4]).toHaveTextContent('Download Aumy on Google Play');
    expect(links[4]).toHaveAttribute('href', buttons('Download Aumy on Google Play')[0].getAttribute('href'));
    fireEvent.click(links[4]);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('play', 'menu'));
    expect(within(menu()).queryByRole('link', { name: /Book a call/ })).toBeNull(); // a small clinic downloads Aumy; the call is not for it
  });

  test('somebody who looked at Pricing and came back by a link still carries the ad to Google Play', () => {
    on(ANDROID, '?fbclid=IwAR0abc&utm_source=ig&ad_id=120250398201800403&campaign_id=120250365102080403');
    const first = render(<BasicStart />);
    first.unmount();
    on(ANDROID, '');
    // The address is a stand-in here (above), so it changes by hand where the page changes it.
    const back = jest.spyOn(window.history, 'replaceState').mockImplementation((_state, _title, url) => { window.location.search = new URL(url, 'https://aumai.co.in').search; });
    render(<BasicStart />);
    back.mockRestore();
    const referrer = new URL(buttons('Download Aumy on Google Play')[0].href).searchParams.get('referrer');
    expect(new URLSearchParams(referrer).get('ad_id')).toBe('120250398201800403');
    expect(new URLSearchParams(referrer).get('campaign_id')).toBe('120250365102080403');
  });

  test('a tap tells the pixel where it leads and which button it was, and the link is followed by the tap itself', () => {
    render(<BasicStart />);
    const [top, afterList, bottom, sticky] = buttons('Download Aumy on Google Play');
    fireEvent.click(top);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('play', 'top'));
    expect(lastClick).toEqual({ prevented: false });
    fireEvent.click(afterList);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('play', 'after_list'));
    fireEvent.click(bottom);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('play', 'bottom'));
    fireEvent.click(sticky);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('play', 'sticky'));
    expect(window.fbq).toHaveBeenCalledTimes(4);
    expect(window.location.assign).not.toHaveBeenCalled();
  });

  test('the two quiet links: the browser sign-up with the ad tags, and WhatsApp', () => {
    jest.useFakeTimers();
    render(<BasicStart />);
    const browser = screen.getByRole('link', { name: BROWSER });
    expect(browser).toHaveAttribute('href', `${SIGNUP}&fbclid=IwAR0abc&utm_source=ig`);
    expect(screen.getByRole('link', { name: HELP })).toHaveAttribute('href', 'https://wa.me/918007189868');
    fireEvent.click(browser);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('web', 'top'));
    expect(lastClick).toEqual({ prevented: true });
    expect(window.location.assign).not.toHaveBeenCalled(); // the event gets its moment first
    act(() => { jest.advanceTimersByTime(300); });
    expect(window.location.assign).toHaveBeenCalledWith(`${SIGNUP}&fbclid=IwAR0abc&utm_source=ig`);
  });
});

describe('an iPhone', () => {
  beforeEach(() => on(IPHONE, '?fbclid=IwAR0abc'));

  test('every main button opens the App Store, and nothing about opening the app twice (the App Store holds 1.0.9)', () => {
    render(<BasicStart />);
    const all = buttons('Download Aumy on the App Store');
    expect(all).toHaveLength(4);
    all.forEach((a) => expect(a).toHaveAttribute('href', APP_STORE));
    expect(screen.getAllByText(APP_LINE)).toHaveLength(3);
    expect(screen.queryByText(REOPEN)).toBeNull();
    expect(screen.getByRole('link', { name: BROWSER })).toHaveAttribute('href', `${SIGNUP}&fbclid=IwAR0abc`);
    expect(screen.getByRole('link', { name: HELP })).toHaveAttribute('href', 'https://wa.me/918007189868');
    fireEvent.click(all[0]);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('appstore', 'top'));
    expect(lastClick).toEqual({ prevented: false });
  });
});

describe('a computer', () => {
  beforeEach(() => on(WINDOWS, '?fbclid=IwAR0abc&utm_campaign=basic'));

  test('the main button signs up in the browser: the event first, then the sign-up with the ad tags', () => {
    jest.useFakeTimers();
    render(<BasicStart />);
    const all = buttons('Start with Aumy Basic');
    expect(all).toHaveLength(4);
    all.forEach((a) => expect(a).toHaveAttribute('href', `${SIGNUP}&fbclid=IwAR0abc&utm_campaign=basic`));
    expect(screen.getAllByText(WEB_LINE)).toHaveLength(3);
    expect(screen.queryByText(REOPEN)).toBeNull();
    expect(screen.queryByRole('link', { name: BROWSER })).toBeNull();
    expect(screen.getByRole('link', { name: HELP })).toHaveAttribute('href', 'https://wa.me/918007189868');

    fireEvent.click(all[1]);
    fireEvent.click(all[1]); // a second tap in the same moment is not a second event
    expect(window.fbq).toHaveBeenCalledTimes(1);
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('web', 'after_list'));
    expect(lastClick).toEqual({ prevented: true });
    expect(window.location.assign).not.toHaveBeenCalled();
    act(() => { jest.advanceTimersByTime(300); });
    expect(window.location.assign).toHaveBeenCalledTimes(1);
    expect(window.location.assign).toHaveBeenCalledWith(`${SIGNUP}&fbclid=IwAR0abc&utm_campaign=basic`);
  });

  test('a new tab (Ctrl + click) is left to the browser, and the page with a blocked pixel still works', () => {
    window.fbq = undefined;
    render(<BasicStart />);
    fireEvent.click(buttons('Start with Aumy Basic')[0], { ctrlKey: true });
    expect(lastClick).toEqual({ prevented: false });
    expect(window.location.assign).not.toHaveBeenCalled();
  });
});

// A tap on a store button is also told to Aumy itself (src/lib/basicStoreTap.js; what it sends is tested there).
describe('the store tap, told to Aumy', () => {
  const TAP_URL = 'https://aumy.aumai.co.in/api/v1/public/basic-store-tap';
  const live = (userAgent, search) => { on(userAgent, search); window.location.hostname = 'aumai.co.in'; };
  const ID = (n) => `11111111-1111-4111-8111-11111111111${n}`;
  const realCrypto = Object.getOwnPropertyDescriptor(window, 'crypto');
  beforeEach(() => {
    navigator.sendBeacon = jest.fn(() => true); window.fetch = jest.fn(() => Promise.resolve({}));
    let n = 0;
    Object.defineProperty(window, 'crypto', { configurable: true, value: { randomUUID: () => ID(n += 1) } });
  });
  afterEach(() => { delete navigator.sendBeacon; if (realCrypto) Object.defineProperty(window, 'crypto', realCrypto); else delete window.crypto; });
  const referrerOf = (a) => new URLSearchParams(new URL(a.getAttribute('href')).searchParams.get('referrer'));

  test('Android: each tap on a Google Play button sends one beacon, and the tap still follows the link', () => {
    live(ANDROID, '?fbclid=IwAR0abc&utm_source=ig');
    render(<BasicStart />);
    const all = buttons('Download Aumy on Google Play');
    fireEvent.click(all[0]);
    expect(navigator.sendBeacon).toHaveBeenCalledTimes(1);
    expect(navigator.sendBeacon.mock.calls[0][0]).toBe(TAP_URL);
    expect(JSON.parse(navigator.sendBeacon.mock.calls[0][1])).toEqual({ store: 'play', tap_id: ID(1), ad_click: { fbclid: 'IwAR0abc', utm_source: 'ig', landing_url: 'https://aumai.co.in/basic' } });
    expect(lastClick).toEqual({ prevented: false });
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('play', 'top'));
    all.slice(1).forEach((a) => fireEvent.click(a));
    expect(navigator.sendBeacon).toHaveBeenCalledTimes(4);
    expect(window.fetch).not.toHaveBeenCalled();
    expect(window.location.assign).not.toHaveBeenCalled();
  });

  test('the link the tap follows carries the very id the beacon named, a new one for every tap', () => {
    live(ANDROID, '?fbclid=IwAR0abc');
    render(<BasicStart />);
    const [top, afterList] = buttons('Download Aumy on Google Play');
    expect(referrerOf(top).get('tap')).toBeNull(); // before a tap: a plain link, good on anything
    fireEvent.click(top); fireEvent.click(top); fireEvent.click(afterList);
    const told = navigator.sendBeacon.mock.calls.map((c) => JSON.parse(c[1]).tap_id);
    expect(told).toEqual([ID(1), ID(2), ID(3)]);
    expect([referrerOf(top).get('tap'), referrerOf(afterList).get('tap')]).toEqual([ID(2), ID(3)]);
    expect(Object.fromEntries(referrerOf(top))).toEqual({ utm_source: 'aumai_basic', utm_medium: 'web', tap: ID(2), fbclid: 'IwAR0abc' });
  });

  test('Aumy was not told, or this browser cannot make an id: the link has none, and still opens the store', () => {
    live(ANDROID, '?fbclid=IwAR0abc');
    navigator.sendBeacon = jest.fn(() => { throw new Error('blocked'); });
    render(<BasicStart />);
    const [top] = buttons('Download Aumy on Google Play');
    fireEvent.click(top);
    expect(referrerOf(top).get('tap')).toBeNull();
    navigator.sendBeacon = jest.fn(() => true);
    Object.defineProperty(window, 'crypto', { configurable: true, value: undefined });
    fireEvent.click(top);
    expect(JSON.parse(navigator.sendBeacon.mock.calls[0][1])).not.toHaveProperty('tap_id');
    expect(top).toHaveAttribute('href', `${PLAY}&referrer=${encodeURIComponent('utm_source=aumai_basic&utm_medium=web&fbclid=IwAR0abc')}`);
    expect(lastClick).toEqual({ prevented: false });
  });

  test('should the App Store ever be told too: no id for it, and its button never becomes a Google Play link', () => {
    live(IPHONE, '?fbclid=IwAR0abc');
    STORE_TAPS.push('appstore');
    try {
      render(<BasicStart />);
      const [top] = buttons('Download Aumy on the App Store');
      fireEvent.click(top);
      expect(JSON.parse(navigator.sendBeacon.mock.calls[0][1])).toEqual({ store: 'appstore', ad_click: { fbclid: 'IwAR0abc', landing_url: 'https://aumai.co.in/basic' } });
      expect(top).toHaveAttribute('href', APP_STORE);
    } finally { STORE_TAPS.pop(); }
  });

  // Apple does not let an app tell who somebody is from their network connection: STORE_TAPS leaves the App Store out until the owner says so.
  test('iPhone: a tap on an App Store button is told to our pixel only, never to Aumy, and still opens the store', () => {
    live(IPHONE, '?fbclid=IwAR0abc');
    render(<BasicStart />);
    fireEvent.click(buttons('Download Aumy on the App Store')[3]);
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
    expect(window.fbq).toHaveBeenCalledTimes(1);
    expect(lastClick).toEqual({ prevented: false });
  });

  test('the browser route is not told: neither the quiet link on a phone nor the main button on a computer', () => {
    jest.useFakeTimers();
    live(ANDROID, '?fbclid=IwAR0abc');
    const view = render(<BasicStart />);
    fireEvent.click(screen.getByRole('link', { name: BROWSER }));
    fireEvent.click(screen.getByRole('link', { name: HELP }));
    act(() => { jest.advanceTimersByTime(300); });
    view.unmount();
    live(WINDOWS, '?fbclid=IwAR0abc');
    render(<BasicStart />);
    fireEvent.click(buttons('Start with Aumy Basic')[0]);
    act(() => { jest.advanceTimersByTime(300); });
    expect(window.fbq).toHaveBeenCalledTimes(2); // the pixel heard both taps on the browser route
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  test('a beacon that breaks never stops the tap: the link is followed and the pixel is told', () => {
    live(ANDROID, '?fbclid=IwAR0abc');
    navigator.sendBeacon = jest.fn(() => { throw new Error('blocked'); });
    window.fetch = jest.fn(() => { throw new Error('blocked'); });
    render(<BasicStart />);
    expect(() => fireEvent.click(buttons('Download Aumy on Google Play')[0])).not.toThrow();
    expect(lastClick).toEqual({ prevented: false });
    expect(window.fbq).toHaveBeenLastCalledWith(...tapEvent('play', 'top'));
  });

  test('away from the live site (a local build, a preview) nothing is sent', () => {
    on(ANDROID, '?fbclid=IwAR0abc');
    window.location.hostname = 'localhost';
    render(<BasicStart />);
    fireEvent.click(buttons('Download Aumy on Google Play')[0]);
    expect(lastClick).toEqual({ prevented: false });
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });
});
