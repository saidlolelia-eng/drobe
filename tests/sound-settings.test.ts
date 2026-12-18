import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSoundEnabled, defaultSoundEnabled } from '../src/lib/soundSettings';

test('sound defaults to on', () => {
  assert.equal(defaultSoundEnabled(), true);
  assert.equal(normalizeSoundEnabled(undefined), true);
  assert.equal(normalizeSoundEnabled(null), true);
});

test('sound setting persists as boolean', () => {
  assert.equal(normalizeSoundEnabled(true), true);
  assert.equal(normalizeSoundEnabled(false), false);
  assert.equal(normalizeSoundEnabled(1), true);
  assert.equal(normalizeSoundEnabled(0), false);
});