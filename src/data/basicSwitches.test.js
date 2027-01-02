// The two switches of the Basic offer (basicSwitches.js): what /pricing, /refund and /basic say with each of them on and off.
const load = (free, more, inBuild = true) => {
  let out;
  jest.isolateModules(() => {
    jest.doMock('./basicSwitches', () => ({ BASIC_FREE_MONTH: free, BASIC_FREE_MONTH_IN_BUILD: inBuild, BASIC_FREE_MONTH_SIGN_UP_BY: '2027-01-31', BASIC_MORE_FOLLOW_UPS: more }));
    out = { price: require('./pricing'), start: require('./basicStart') };
  });
  return out;
};
const plan = (p, id) => p.PLANS.find((x) => x.id === id);
const MORE = /advised|unfinished|check.ups/i;

test('free month on: the rules with their numbers, and every price as before', () => {
  const { price, start } = load(true, false);
  expect(price.PLANS.map((p) => p.monthly)).toEqual([6740, 15000, 20000, 30000]);
  const said = JSON.stringify([price.FAQS, start.refundWords(start.UNREAD.free).rules]);
  expect(said).toContain('₹7,953.20 a month: ₹6,740 + 18% GST');
  expect(said).toContain('keeps our refund promise');
  expect(JSON.stringify([price.PLANS[0].offer, price.FAQS, price.SEO, price.SUMMARY, start.refundWords(start.UNREAD.free)])).not.toMatch(/trial|guarantee|first 25|₹5,000|5,900|for life|10,000/i);
});

// What Google, an AI assistant or a phone without our code reads, on 1 February too: the free month never without its date.
test('the built words: the free month always stands with the last day to sign up, and its year', () => {
  const { price, start } = load(true, false);
  const free = price.FAQS.find((f) => f.q === 'Is the first month of Basic free?').a;
  [free, price.offerWords(price.PLANS[0]), price.SEO.description, price.SUMMARY, start.refundWords(start.UNREAD.free).offer, start.freeWords(start.UNREAD.free).by]
    .forEach((x) => expect(x).toContain('31 January 2027'));
});

// Until the free month is on in Aumy (BASIC_FREE_MONTH_IN_BUILD false), and with the whole thing off.
test.each([[true, false], [false, true]])('the built words without the free month (on %s, in the build %s): the pages as they were', (free, inBuild) => {
  const { price, start } = load(free, false, inBuild);
  expect(price.PLANS.map((p) => p.monthly)).toEqual([6740, 15000, 20000, 30000]);
  expect(plan(price, 'basic').offer).toBeNull();
  expect(plan(price, 'basic').badge).toBeNull();
  expect(price.FAQS).toHaveLength(6);
  expect(start.refundWords(start.UNREAD.free)).toBeNull();
  expect(JSON.stringify([price.PLANS, price.FAQS, price.SEO, price.SUMMARY])).not.toMatch(/first month|free month|autopay/i);
});

test('more follow-ups off: no page says Basic has them; on: they are in Basic and no longer a reason for Pro', () => {
  const off = load(true, false);
  expect(plan(off.price, 'basic').includes.join()).not.toMatch(MORE);
  expect(plan(off.price, 'pro').includes.join()).toMatch(MORE);
  expect(JSON.stringify(off.start.GET)).not.toMatch(MORE);
  const on = load(true, true);
  expect(plan(on.price, 'basic').includes.join()).toMatch(MORE);
  expect(plan(on.price, 'pro').includes.join()).not.toMatch(MORE);
  expect(on.start.GET.items).toHaveLength(10);
  expect(on.start.GROW.next.items.join()).not.toMatch(MORE);
});
