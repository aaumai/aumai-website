import { keepAdTags } from './keepAdTags';

const at = (path) => window.history.replaceState(null, '', path);
const AD = 'utm_source=ig&utm_medium=paid&utm_campaign=11&utm_content=33&utm_term=Instagram_Reels&campaign_id=11&adset_id=22&ad_id=33';

beforeEach(() => { sessionStorage.clear(); at('/basic'); });

test('somebody from an ad looks around and comes back by a link: the ad names are on the address again, the click id is not', () => {
  at(`/basic?${AD}&fbclid=IwAR0abc`);
  keepAdTags();
  expect(window.location.search).toBe(`?${AD}&fbclid=IwAR0abc`);
  at('/basic');
  keepAdTags();
  const q = new URLSearchParams(window.location.search);
  expect(Object.fromEntries(q)).toEqual(Object.fromEntries(new URLSearchParams(AD)));
  expect(q.has('fbclid')).toBe(false);
});

test('a visit without an ad changes nothing', () => {
  at('/basic?from=pricing#place');
  keepAdTags();
  expect(window.location.search + window.location.hash).toBe('?from=pricing#place');
  expect(sessionStorage.length).toBe(0);
});

test('what else is on the address stays', () => {
  at('/basic?ad_id=33'); keepAdTags();
  at('/basic?from=pricing#x'); keepAdTags();
  expect(window.location.search + window.location.hash).toBe('?from=pricing&ad_id=33#x');
});

test('a newer ad wins, and an ad click without names never gets the last names', () => {
  at('/basic?ad_id=33'); keepAdTags();
  at('/basic?ad_id=44'); keepAdTags();
  at('/basic'); keepAdTags();
  expect(new URLSearchParams(window.location.search).get('ad_id')).toBe('44');
  at('/basic?fbclid=new'); keepAdTags();
  expect(window.location.search).toBe('?fbclid=new');
  at('/basic'); keepAdTags();
  expect(window.location.search).toBe('');
});

test('no storage, or something unreadable in it: the page goes on', () => {
  sessionStorage.setItem('aumy_ad_tags', '{broken');
  expect(() => keepAdTags()).not.toThrow();
  const get = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
  expect(() => keepAdTags()).not.toThrow();
  expect(window.location.search).toBe('');
  get.mockRestore();
});
