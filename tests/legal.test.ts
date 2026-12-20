import test from 'node:test';
import assert from 'node:assert/strict';
import { legalKindFromPath } from '../src/navigation';

test('legalKindFromPath maps policy routes', () => {
  assert.equal(legalKindFromPath('/privacy'), 'privacy');
  assert.equal(legalKindFromPath('/privacy/'), 'privacy');
  assert.equal(legalKindFromPath('/terms'), 'terms');
  assert.equal(legalKindFromPath('/terms/'), 'terms');
  assert.equal(legalKindFromPath('/'), null);
  assert.equal(legalKindFromPath('/closet'), null);
});
