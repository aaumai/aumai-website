// The two switches of the Basic offer (basicSwitches.js): what /pricing, /refund and /basic say with each of them on and off.
const load = (free, more) => {
  let out;
  jest.isolateModules(() => {
    jest.doMock('./basicSwitches', () => ({ BASIC_FREE_MONTH: free, BASIC_FREE_MONTH_SIGN_UP_BY: '2027-01-31', BASIC_MORE_FOLLOW_UPS: more }));
    out = { price: require('./pricing'), start: require('./basicStart') };
  });
  return out;
};
const plan = (p, id) => p.PLANS.find((x) => x.id === id);
const MORE = /advised|unfinished|check.ups/i;

test('free month on: ₹5,000 for life for who signs up itself, ₹10,000 when our team sets it up, and the other prices stay', () => {
  const { price, start } = load(true, false);
  expect(price.PLANS.map((p) => p.monthly)).toEqual([5000, 15000, 20000, 30000]);
  expect(price.PLANS[0].both).toBe('₹5,000 a month + GST when you sign up yourself, ₹10,000 a month + GST when our team sets it up for you.');
  const said = JSON.stringify([price.FAQS, start.REFUND.rules]);
  expect(said).toContain('₹5,900 a month: ₹5,000 + 18% GST');
  expect(said).toContain('you have our refund promise');
  expect(JSON.stringify([price.PLANS[0].offer, price.FAQS, price.SEO, price.SUMMARY, start.REFUND])).not.toMatch(/trial|guarantee|first 25/i);
});

// What Google, an AI assistant or a phone without our code reads, on 1 February too: the free month never without its date.
test('the built words: the free month always stands with the last day to sign up, and its year', () => {
  const { price, start } = load(true, false);
  const free = price.FAQS.find((f) => f.q === 'Is the first month of Basic free?').a;
  [free, price.offerWords(price.PLANS[0]), price.SEO.description, price.SUMMARY, start.REFUND.offer(start.UNREAD.free), start.freeWords(start.UNREAD.free).by]
    .forEach((x) => expect(x).toContain('31 January 2027'));
  expect(start.REFUND.rules.join(' ')).not.toMatch(/first month is free/);
});

test('free month off: the pages as they were', () => {
  const { price, start } = load(false, false);
  expect(price.PLANS.map((p) => p.monthly)).toEqual([10000, 15000, 20000, 30000]);
  expect(plan(price, 'basic').offer).toBeNull();
  expect(plan(price, 'basic').badge).toBeNull();
  expect(plan(price, 'basic').both).toBeNull();
  expect(price.FAQS).toHaveLength(6);
  expect(start.REFUND).toBeNull();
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
