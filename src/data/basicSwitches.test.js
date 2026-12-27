// The two switches of the Basic offer (basicSwitches.js): what /pricing, /refund and /basic say with each of them on and off.
const load = (free, more) => {
  let out;
  jest.isolateModules(() => {
    jest.doMock('./basicSwitches', () => ({ BASIC_FREE_MONTH: free, BASIC_MORE_FOLLOW_UPS: more }));
    out = { price: require('./pricing'), start: require('./basicStart') };
  });
  return out;
};
const plan = (p, id) => p.PLANS.find((x) => x.id === id);
const MORE = /advised|unfinished|check.ups/i;

test('free month on: Basic is ₹5,000 for life after a free month, and the other prices stay', () => {
  const { price, start } = load(true, false);
  expect(price.PLANS.map((p) => p.monthly)).toEqual([5000, 15000, 20000, 30000]);
  const said = JSON.stringify([price.PLANS[0].offer, price.FAQS, price.SEO, price.SUMMARY, start.REFUND]);
  expect(said).toContain('₹5,900 a month: ₹5,000 + 18% GST');
  expect(said).toContain('your refund promise stays');
  expect(said).not.toMatch(/10,000|trial|guarantee|first 25/i);
});

test('free month off: the pages as they were', () => {
  const { price, start } = load(false, false);
  expect(price.PLANS.map((p) => p.monthly)).toEqual([10000, 15000, 20000, 30000]);
  expect(plan(price, 'basic').offer).toBeNull();
  expect(plan(price, 'basic').badge).toBeNull();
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
