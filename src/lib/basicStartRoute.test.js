import { FIRST_ROUTE, REFERRER_MAX, deviceOf, playUrl, startRoute, webSignupUrl } from './basicStartRoute';

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const ANDROID_INSTAGRAM = 'Mozilla/5.0 (Linux; Android 13; SM-A546E Build/TP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 361.0.0.46.88 Android';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const PLAY = 'https://play.google.com/store/apps/details?id=co.aumai.ehr';
const APP_STORE = 'https://apps.apple.com/in/app/aumy/id6780580041';
const SIGNUP = 'https://aumy.aumai.co.in/signup?plan=basic';

const clearCookies = () => document.cookie.split(';').forEach((c) => { document.cookie = `${c.split('=')[0].trim()}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`; });

beforeEach(() => {
  window.history.pushState({}, '', '/basic');
  window.localStorage.clear();
  clearCookies();
});

describe('deviceOf', () => {
  test('phones, tablets and computers', () => {
    expect(deviceOf({ userAgent: ANDROID, maxTouchPoints: 5 })).toBe('android');
    expect(deviceOf({ userAgent: ANDROID_INSTAGRAM, maxTouchPoints: 5 })).toBe('android');
    expect(deviceOf({ userAgent: IPHONE, maxTouchPoints: 5 })).toBe('ios');
    expect(deviceOf({ userAgent: MAC, maxTouchPoints: 5 })).toBe('ios'); // an iPad says it is a Mac
    expect(deviceOf({ userAgent: MAC, maxTouchPoints: 0 })).toBe('other');
    expect(deviceOf({ userAgent: WINDOWS, maxTouchPoints: 0 })).toBe('other');
    expect(deviceOf(null)).toBe('other');
  });
});

describe('playUrl', () => {
  test('the listing /app uses, with the referrer url-encoded', () => {
    const url = playUrl('');
    expect(url).toBe(`${PLAY}&referrer=utm_source%3Daumai_basic%26utm_medium%3Dweb`);
    expect(new URL(url).searchParams.get('id')).toBe('co.aumai.ehr');
  });

  const referrerOf = (url) => new URL(url).searchParams.get('referrer');
  const TAP = '11111111-1111-4111-8111-111111111111';

  test("the ad's click id and the ad's names go into the referrer, and nothing else on the page's address does", () => {
    const url = playUrl('?fbclid=IwAR0_abc-123&utm_source=fb&utm_medium=paid&utm_campaign=basic&utm_content=film%202&utm_term=x&ad_id=42&adset_id=43&campaign_id=44&name=Priya&mobile=9876543210');
    expect(referrerOf(url)).toBe('utm_source=aumai_basic&utm_medium=web&fbclid=IwAR0_abc-123&ad_id=42&adset_id=43&campaign_id=44&utm_campaign=basic&utm_content=film+2');
    expect(new URL(url).searchParams.get('id')).toBe('co.aumai.ehr'); // the click id never spills into Google Play's own address
    expect(new URL(url).searchParams.get('fbclid')).toBeNull();
  });

  test("the id of the tap comes first, then the click with the time Meta's cookie noted for it", () => {
    document.cookie = '_fbc=fb.1.1766770000000.IwAR0abc; path=/';
    expect(referrerOf(playUrl('?fbclid=IwAR0abc&ad_id=42', TAP))).toBe(`utm_source=aumai_basic&utm_medium=web&tap=${TAP}&fbclid=IwAR0abc&fbclid_at=1766770000000&ad_id=42`);
    // The cookie holds another, older click: the address's own counts, and its time is not known.
    expect(referrerOf(playUrl('?fbclid=NEWER'))).toBe('utm_source=aumai_basic&utm_medium=web&fbclid=NEWER');
  });

  test("the address lost the click: the one Meta's cookie still holds, with its own time", () => {
    document.cookie = '_fbc=fb.1.1766770000000.IwAR0abc; path=/';
    expect(referrerOf(playUrl(''))).toBe('utm_source=aumai_basic&utm_medium=web&fbclid=IwAR0abc&fbclid_at=1766770000000');
    clearCookies();
    document.cookie = '_fbc=nonsense; path=/';
    expect(referrerOf(playUrl(''))).toBe('utm_source=aumai_basic&utm_medium=web');
  });

  test("never longer than Google Play takes: what does not fit is left out whole, the tap and the click before the ad's names", () => {
    const fbclid = `IwZXh0bgNhZW0B${'x'.repeat(180)}`;
    const ids = 'ad_id=120250382119210403&adset_id=120250382119210404&campaign_id=120250365102080403';
    const url = playUrl(`?fbclid=${fbclid}&${ids}&utm_campaign=${'y'.repeat(400)}&utm_content=film2`, TAP);
    expect(url.split('&referrer=')[1].length).toBeLessThanOrEqual(REFERRER_MAX);
    const got = new URLSearchParams(referrerOf(url));
    expect([got.get('tap'), got.get('fbclid'), got.get('ad_id'), got.get('campaign_id'), got.get('utm_campaign'), got.get('utm_content')]).toEqual([TAP, fbclid, '120250382119210403', '120250365102080403', null, 'film2']);
    // A click id that cannot fit is not cut: half an id is a wrong one. The tap's id still says which click it was.
    const over = new URLSearchParams(referrerOf(playUrl(`?fbclid=${'z'.repeat(600)}`, TAP)));
    expect([over.get('tap'), over.get('fbclid')]).toEqual([TAP, null]);
  });

  test('a click id with odd characters stays inside the referrer', () => {
    const referrer = new URL(playUrl(`?fbclid=${encodeURIComponent('a&b=c d')}`)).searchParams.get('referrer');
    expect(new URLSearchParams(referrer).get('fbclid')).toBe('a&b=c d');
    expect(new URLSearchParams(referrer).get('utm_medium')).toBe('web');
  });
});

describe('webSignupUrl', () => {
  test('with nothing on the address it is the plain sign-up', () => {
    expect(webSignupUrl()).toBe(SIGNUP);
  });

  test("everything on the page's address goes along, and the plan is never replaced", () => {
    window.history.pushState({}, '', '/basic?fbclid=IwAR0abc&utm_source=ig&utm_medium=paid&utm_campaign=basic&ad_id=1&adset_id=2&campaign_id=3&plan=pro');
    const q = new URL(webSignupUrl()).searchParams;
    expect(q.get('plan')).toBe('basic');
    expect(q.get('fbclid')).toBe('IwAR0abc');
    expect(q.get('utm_source')).toBe('ig');
    expect(q.get('utm_medium')).toBe('paid');
    expect(q.get('utm_campaign')).toBe('basic');
    expect([q.get('ad_id'), q.get('adset_id'), q.get('campaign_id')]).toEqual(['1', '2', '3']);
  });

  test("Meta's cookies and the tag's browser id go along under the names the sign-up page reads", () => {
    document.cookie = '_fbc=fb.1.1766770000000.IwAR0abc; path=/';
    document.cookie = '_fbp=fb.1.1766770000000.123456789; path=/';
    window.localStorage.setItem('aumy_anon', 'a-test-123');
    const q = new URL(webSignupUrl()).searchParams;
    expect(q.get('fbc')).toBe('fb.1.1766770000000.IwAR0abc');
    expect(q.get('fbp')).toBe('fb.1.1766770000000.123456789');
    expect(q.get('aumy_anon')).toBe('a-test-123');
  });
});

describe('startRoute', () => {
  test('before the page knows the device: the browser sign-up, a plain link', () => {
    expect(FIRST_ROUTE).toEqual({ to: 'web', href: SIGNUP });
  });

  test('Android opens Google Play, an iPhone the App Store, a computer the sign-up', () => {
    window.history.pushState({}, '', '/basic?fbclid=IwAR0abc');
    expect(startRoute('android')).toEqual({ to: 'play', href: `${PLAY}&referrer=${encodeURIComponent('utm_source=aumai_basic&utm_medium=web&fbclid=IwAR0abc')}` });
    expect(startRoute('ios')).toEqual({ to: 'appstore', href: APP_STORE });
    expect(startRoute('other')).toEqual({ to: 'web', href: `${SIGNUP}&fbclid=IwAR0abc` });
  });

  test('a phone whose switch is off signs up in the browser', () => {
    jest.isolateModules(() => {
      jest.doMock('../data/basicStart', () => ({ ...jest.requireActual('../data/basicStart'), ANDROID_APP_SIGNUP_OPEN: false, IOS_APP_SIGNUP_OPEN: false }));
      const off = require('./basicStartRoute');
      expect(off.startRoute('android')).toEqual({ to: 'web', href: SIGNUP });
      expect(off.startRoute('ios')).toEqual({ to: 'web', href: SIGNUP });
    });
    jest.dontMock('../data/basicStart');
  });
});
