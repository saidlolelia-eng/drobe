import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeText, isAllowedOrigin, clampNumber } from '../src/lib/security';

test('sanitizeText strips angle brackets and trims', () => {
  assert.equal(sanitizeText('  <script>x</script>  ', 100), 'scriptx/script');
});

test('isAllowedOrigin allows listed origins and blocks others', () => {
  const allowed = ['https://drobe.freebuff.site'];
  assert.equal(isAllowedOrigin('https://drobe.freebuff.site', allowed), true);
  assert.equal(isAllowedOrigin('https://evil.example', allowed), false);
  assert.equal(isAllowedOrigin(undefined, allowed), true);
});

test('clampNumber bounds values', () => {
  assert.equal(clampNumber(5, 0, 10), 5);
  assert.equal(clampNumber(100, 0, 10), 10);
  assert.equal(clampNumber(-5, 0, 10), 0);
});
