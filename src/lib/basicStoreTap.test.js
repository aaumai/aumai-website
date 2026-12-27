import { newTapId, tellStoreTap } from './basicStoreTap';

const URL_ = 'https://aumy.aumai.co.in/api/v1/public/basic-store-tap';
const realLocation = window.location;

function at(hostname, search = '') {
  delete window.location;
  window.location = { hostname, search, origin: `https://${hostname}`, pathname: '/basic', href: `https://${hostname}/basic${search}` };
}
const clearCookies = () => document.cookie.split(';').forEach((c) => { document.cookie = `${c.split('=')[0].trim()}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`; });

beforeEach(() => {
  window.localStorage.clear();
  clearCookies();
  navigator.sendBeacon = jest.fn(() => true);
  window.fetch = jest.fn(() => Promise.resolve({ status: 204 }));
  at('aumai.co.in', '?fbclid=IwAR0abc&utm_source=ig&utm_medium=paid&utm_campaign=basic&utm_content=film%202&ad_id=120&adset_id=77&campaign_id=5&name=Priya&mobile=9876543210');
});
afterEach(() => { window.location = realLocation; delete navigator.sendBeacon; clearCookies(); });

const sent = () => JSON.parse(navigator.sendBeacon.mock.calls[0][1]);

describe('a tap on a store button, told to Aumy', () => {
  test('one beacon: the store, and what the ad click left in this browser', () => {
    document.cookie = '_fbc=fb.1.1766800000000.IwAR0abc; path=/';
    document.cookie = '_fbp=fb.1.1766800000000.1234567890; path=/';
    window.localStorage.setItem('aumy_anon', 'anon-1234');
    expect(tellStoreTap('play')).toBe(true);
    expect(navigator.sendBeacon).toHaveBeenCalledTimes(1);
    expect(navigator.sendBeacon.mock.calls[0][0]).toBe(URL_);
    // A string: the browser sends it as text/plain, which needs no permission from the server first.
    expect(typeof navigator.sendBeacon.mock.calls[0][1]).toBe('string');
    expect(sent()).toEqual({
      store: 'play',
      ad_click: {
        fbclid: 'IwAR0abc', fbc: 'fb.1.1766800000000.IwAR0abc', fbp: 'fb.1.1766800000000.1234567890', landing_url: 'https://aumai.co.in/basic',
        utm_source: 'ig', utm_medium: 'paid', utm_campaign: 'basic', utm_content: 'film 2', ad_id: '120', adset_id: '77', campaign_id: '5', anon_id: 'anon-1234',
      },
    });
    expect(window.fetch).not.toHaveBeenCalled();
  });

  test('the id of the tap goes along when there is one', () => {
    const id = '11111111-1111-4111-8111-111111111111';
    tellStoreTap('play', id);
    expect(sent()).toMatchObject({ store: 'play', tap_id: id });
    navigator.sendBeacon.mockClear();
    tellStoreTap('play', null);
    expect(sent()).not.toHaveProperty('tap_id');
  });

  test('the App Store button says appstore; a visitor with no ad click still counts as a tap', () => {
    at('www.aumai.co.in');
    expect(tellStoreTap('appstore')).toBe(true);
    expect(sent()).toEqual({ store: 'appstore', ad_click: { landing_url: 'https://www.aumai.co.in/basic' } });
  });

  test('nothing a person is named by goes along, whatever the address carries', () => {
    tellStoreTap('play');
    const body = navigator.sendBeacon.mock.calls[0][1];
    expect(body).not.toMatch(/Priya|9876543210|name|mobile|email/);
    expect(body.length).toBeLessThan(8 * 1024); // the server reads at most 8 kB
  });

  test('a very long tag is cut, so the beacon stays small', () => {
    at('aumai.co.in', `?fbclid=${'x'.repeat(3000)}&utm_campaign=${'y'.repeat(3000)}`);
    tellStoreTap('play');
    const click = sent().ad_click;
    expect(click.fbclid).toHaveLength(500);
    expect(click.utm_campaign).toHaveLength(500);
    expect(navigator.sendBeacon.mock.calls[0][1].length).toBeLessThan(8 * 1024);
  });

  test('only the two stores: the browser route, or anything else, sends nothing', () => {
    ['web', 'browser', '', undefined, null, 'PLAY'].forEach((to) => expect(tellStoreTap(to)).toBe(false));
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  test('only on the live site: a local build or a preview sends nothing', () => {
    ['localhost', '127.0.0.1', 'aumai-website.pages.dev', 'aumydev.aumai.co.in', 'aumai.co.in.example.com'].forEach((host) => {
      at(host, '?fbclid=IwAR0abc');
      expect(tellStoreTap('play')).toBe(false);
    });
    expect(navigator.sendBeacon).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  test('a browser without sendBeacon, or one that refuses it: the same text with fetch keepalive, no cookies', () => {
    delete navigator.sendBeacon;
    expect(tellStoreTap('play')).toBe(true);
    navigator.sendBeacon = jest.fn(() => false);
    expect(tellStoreTap('appstore')).toBe(true);
    expect(window.fetch).toHaveBeenCalledTimes(2);
    const [url, init] = window.fetch.mock.calls[0];
    expect(url).toBe(URL_);
    expect(init).toEqual({ method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: expect.any(String) });
    expect(JSON.parse(init.body)).toMatchObject({ store: 'play', ad_click: { fbclid: 'IwAR0abc' } });
    expect(JSON.parse(window.fetch.mock.calls[1][1].body).store).toBe('appstore');
  });

  test('it never throws and never rejects: a broken beacon, a failed request, blocked storage', async () => {
    navigator.sendBeacon = jest.fn(() => { throw new Error('blocked'); });
    expect(tellStoreTap('play')).toBe(false);
    navigator.sendBeacon = jest.fn(() => false);
    window.fetch = jest.fn(() => Promise.reject(new Error('offline')));
    expect(tellStoreTap('play')).toBe(true);
    await Promise.resolve(); // the rejection is swallowed, or jest would fail this test on it
    window.fetch = undefined;
    expect(tellStoreTap('play')).toBe(false);
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('storage blocked'); });
    navigator.sendBeacon = jest.fn(() => true);
    expect(tellStoreTap('play')).toBe(true);
    expect(sent().store).toBe('play');
    getItem.mockRestore();
  });
});

describe('the random id of one tap', () => {
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const real = Object.getOwnPropertyDescriptor(window, 'crypto');
  const crypto = (value) => Object.defineProperty(window, 'crypto', { configurable: true, value });
  const bytes = (b) => b.map((_, i) => (i * 37 + Math.floor(Math.random() * 256)) % 256);
  afterEach(() => { if (real) Object.defineProperty(window, 'crypto', real); else delete window.crypto; });

  test("the browser's own, or made from its random numbers on an older phone; a new one every time", () => {
    crypto({ randomUUID: () => '11111111-1111-4111-8111-111111111111' });
    expect(newTapId()).toBe('11111111-1111-4111-8111-111111111111');
    crypto({ getRandomValues: bytes });
    const many = Array.from({ length: 50 }, newTapId);
    many.forEach((id) => expect(id).toMatch(UUID));
    expect(new Set(many).size).toBe(50);
  });

  test('a browser that cannot make one: none, and nothing breaks', () => {
    crypto(undefined);
    expect(newTapId()).toBeNull();
    crypto({ randomUUID: () => { throw new Error('not a secure page'); } });
    expect(newTapId()).toBeNull();
  });
});
