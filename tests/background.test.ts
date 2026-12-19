import test from 'node:test';
import assert from 'node:assert/strict';
import { removeBackground } from '../src/lib/background';

test('removeBackground keeps original when canvas is unavailable', async () => {
  const input = 'data:image/png;base64,AAAA';
  const out = await removeBackground(input);
  assert.equal(out, input);
});

test('removeBackground passes through non-data urls', async () => {
  const input = 'https://example.com/x.png';
  const out = await removeBackground(input);
  assert.equal(out, input);
});
