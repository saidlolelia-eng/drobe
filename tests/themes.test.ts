import test from 'node:test';
import assert from 'node:assert/strict';
import { COLOR_THEMES, getColorTheme, applyColorTheme } from '../src/lib/themes';

test('named color themes include Gold, Diamond and Navy', () => {
  const keys = COLOR_THEMES.map((theme) => theme.key);
  assert.ok(keys.includes('gold'));
  assert.ok(keys.includes('diamond'));
  assert.ok(keys.includes('navy'));
});

test('applyColorTheme overrides accent colors', () => {
  const gold = getColorTheme('gold');
  const themed = applyColorTheme({} as any, 'gold');
  assert.equal(themed.accent, gold.accent);
  assert.equal(themed.accentDeep, gold.accentDeep);
});