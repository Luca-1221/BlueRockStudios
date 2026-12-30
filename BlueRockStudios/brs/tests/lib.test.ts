import test from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { DROPS, PIECES } from '../src/data/catalog';
import { addToCart } from '../src/lib/cart';
import { calculateShippingQuote } from '../src/lib/shipping';
import { nextSku } from '../src/lib/validate';
import { lockAll, unlock } from '../src/lib/store';
const shop = { pieces: PIECES, drops: DROPS }, now = new Date('2026-12-29T12:00:00Z');
test('bag caps one of one; sold and preview are blocked', () => {
  const c = addToCart(shop, [], 'brs-wi26-mug-001', now);
  assert.equal(addToCart(shop, c, 'brs-wi26-mug-001', now).length, 1);
  assert.equal(addToCart(shop, [], 'brs-wi26-tableware-001', now).length, 0);
  assert.equal(addToCart(shop, [], 'brs-sp27-set-001', now).length, 0);
});
test('shipping and SKUs', () => {
  const q = calculateShippingQuote([PIECES[3]!], 'us');
  assert.equal(q.ok && q.cents, 1600);
  assert.equal(nextSku('wi26', 'planters', PIECES.map(p => p.sku)), 'brs-wi26-planter-003');
});
test('only one checkout can hold a piece', async () => {
  process.env.BRS_DATA_FILE = '/tmp/brs-test.json'; rmSync('/tmp/brs-test.json', { force: true });
  assert.equal(await lockAll(['a', 'b'], 'x'), true);
  assert.equal(await lockAll(['c', 'b'], 'y'), false);
  assert.equal(await lockAll(['c'], 'z'), true);
  await unlock(['a', 'b'], 'x');
  assert.equal(await lockAll(['b'], 'y'), true);
});
