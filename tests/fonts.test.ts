import test from 'node:test';
import assert from 'node:assert/strict';
import { FONT_OPTIONS, getFontStyle } from '../src/lib/fonts';

test('font options include default and system stacks', () => {
  const keys = FONT_OPTIONS.map((font) => font.key);
  assert.ok(keys.includes('drobe'));
  assert.ok(keys.includes('system'));
  assert.ok(keys.includes('serif'));
});

test('getFontStyle returns empty for default and a stack otherwise', () => {
  assert.deepEqual(getFontStyle('body', 'drobe'), {});
  const style = getFontStyle('body', 'system');
  assert.ok(typeof style.fontFamily === 'string' && style.fontFamily.length > 0);
});