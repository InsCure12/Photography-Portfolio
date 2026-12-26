import assert from 'node:assert/strict';
import test from 'node:test';
import { interleave, labelFor, slugify } from './photos.mjs';

test('interleave takes turns and keeps every photo', () => {
  assert.deepEqual(interleave([['a1', 'a2', 'a3'], ['b1'], ['c1', 'c2']]), ['a1', 'b1', 'c1', 'a2', 'c2', 'a3']);
  assert.deepEqual(interleave([]), []);
});

test('folder names become addresses and labels', () => {
  assert.equal(slugify(' Balinese Ceremony '), 'balinese-ceremony');
  assert.equal(slugify('Food & Drink'), 'food-drink');
  assert.equal(labelFor('balinese-ceremony'), 'Balinese ceremony');
});
