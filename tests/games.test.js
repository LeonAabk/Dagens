import { test } from 'node:test';
import assert from 'node:assert/strict';
import { games } from '../games.js';

test('spill har unike id-er og gyldige felt', () => {
  const ids = games.map(g => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of games) {
    assert.ok(g.name && g.about, g.id);
    assert.ok(g.url === null || g.url.startsWith('https://'), g.id);
  }
});

import { groups } from '../games.js';

test('alle spill hører til en kjent gruppe', () => {
  for (const g of games) assert.ok(groups.includes(g.group), g.id);
});
