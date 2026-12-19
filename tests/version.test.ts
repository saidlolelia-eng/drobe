import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_VERSION } from '../src/lib/constants';

test('version is 1.2.5', () => {
  assert.equal(APP_VERSION, '1.2.5');
});