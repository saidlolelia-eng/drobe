import test from 'node:test';
import assert from 'node:assert/strict';
import { FONT_OPTIONS, getFontStyle } from '../src/lib/fonts';

test('font options include default and system stacks', () => {
  const keys = FONT_OPTIONS.map((font) => font.key);
  assert.ok(keys.includes('drobe'));
  assert.ok(keys.includes('system'));
  assert.ok(keys.includes('serif'));
});

test('new release fonts are available', () => {
  const keys = FONT_OPTIONS.map((font) => font.key);
  for (const key of ['handwritten', 'condensed', 'elegant', 'pixel']) {
    assert.ok(keys.includes(key as any), key);
  }
  for (const key of ['handwritten', 'condensed', 'elegant', 'pixel'] as any) {
    const style = getFontStyle('body', key);
    assert.ok(typeof style.fontFamily === 'string' && style.fontFamily.length > 0);
  }
});

test('getFontStyle returns empty for default and a stack otherwise', () => {
  assert.deepEqual(getFontStyle('body', 'drobe'), {});
  const style = getFontStyle('body', 'system');
  assert.ok(typeof style.fontFamily === 'string' && style.fontFamily.length > 0);
});