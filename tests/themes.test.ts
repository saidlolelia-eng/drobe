import test from 'node:test';
import assert from 'node:assert/strict';
import { COLOR_THEMES, getColorTheme, applyColorTheme } from '../src/lib/themes';

const lightColors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#222222',
  textSecondary: '#6D6876',
  primary: '#111111',
  onPrimary: '#FFFFFF',
} as any;

const darkColors = {
  background: '#0F0E12',
  surface: '#18171D',
  text: '#F3F1F7',
  textSecondary: '#ACA7B7',
  primary: '#F5F2FA',
  onPrimary: '#111111',
} as any;

function luminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrast(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

test('named color themes include Gold, Diamond and Navy', () => {
  const keys = COLOR_THEMES.map((theme) => theme.key);
  assert.ok(keys.includes('gold'));
  assert.ok(keys.includes('diamond'));
  assert.ok(keys.includes('navy'));
});

test('new release themes are available', () => {
  const keys = COLOR_THEMES.map((theme) => theme.key);
  for (const key of ['ocean', 'cherry', 'forest', 'sand', 'midnight', 'candy']) {
    assert.ok(keys.includes(key as any), key);
  }
});

test('applyColorTheme overrides accent colors', () => {
  const gold = getColorTheme('gold');
  const themed = applyColorTheme({} as any, 'gold');
  assert.equal(themed.accent, gold.accent);
  assert.equal(themed.accentDeep, gold.accentDeep);
});

test('every theme has readable contrast in light and dark mode', () => {
  for (const theme of COLOR_THEMES) {
    for (const dark of [false, true]) {
      const base = dark ? darkColors : lightColors;
      const colors = applyColorTheme(base, theme.key, dark);
      // text on background and surface
      assert.ok(contrast(colors.text, colors.background) >= 4.5, `${theme.key} ${dark ? 'dark' : 'light'}: text/background`);
      assert.ok(contrast(colors.text, colors.surface) >= 4.5, `${theme.key} ${dark ? 'dark' : 'light'}: text/surface`);
      assert.ok(contrast(colors.textSecondary, colors.background) >= 3, `${theme.key} ${dark ? 'dark' : 'light'}: textSecondary/background`);
      // button label on accent
      assert.ok(contrast(colors.onAccent, colors.accent) >= 4.5, `${theme.key} ${dark ? 'dark' : 'light'}: onAccent/accent`);
      // accentDeep on accentSoft
      assert.ok(contrast(colors.accentDeep, colors.accentSoft) >= 4.5, `${theme.key} ${dark ? 'dark' : 'light'}: accentDeep/accentSoft`);
      // onPrimary on primary
      assert.ok(contrast(colors.onPrimary, colors.primary) >= 4.5, `${theme.key} ${dark ? 'dark' : 'light'}: onPrimary/primary`);
    }
  }
});
