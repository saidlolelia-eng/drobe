import type { FontPreference } from '../types';

export interface FontOption {
  key: FontPreference;
  label: string;
  preview: string;
  stack: string;
}

export const FONT_OPTIONS: FontOption[] = [
  { key: 'drobe', label: 'Drobe (default)', preview: 'Aa', stack: 'DMSans' },
  { key: 'system', label: 'System', preview: 'Aa', stack: 'system-ui' },
  { key: 'serif', label: 'Serif', preview: 'Aa', stack: 'Georgia' },
  { key: 'rounded', label: 'Rounded', preview: 'Aa', stack: 'system-ui' },
  { key: 'mono', label: 'Mono', preview: 'Aa', stack: 'monospace' },
  { key: 'handwritten', label: 'Handwritten', preview: 'Aa', stack: 'cursive' },
  { key: 'condensed', label: 'Condensed', preview: 'Aa', stack: 'system-ui' },
  { key: 'elegant', label: 'Elegant serif', preview: 'Aa', stack: 'Georgia' },
  { key: 'pixel', label: 'Pixel', preview: 'Aa', stack: 'monospace' },
];

const WEIGHTS: Record<string, string> = {
  display: '600',
  h1: '600',
  h2: '600',
  title: '600',
  subtitle: '600',
  body: '400',
  bodyMedium: '500',
  small: '400',
  smallMedium: '500',
  caption: '500',
  label: '600',
  eyebrow: '700',
  button: '600',
};

const STACKS: Record<FontPreference, string> = {
  drobe: '',
  system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', Times, serif",
  rounded: "'SF Pro Rounded', 'Helvetica Rounded', 'Arial Rounded MT Bold', sans-serif",
  mono: "'SF Mono', Consolas, 'Liberation Mono', monospace",
  handwritten: "'Brush Script MT', 'Segoe Script', cursive",
  condensed: "'Arial Narrow', 'Helvetica Condensed', 'Roboto Condensed', sans-serif",
  elegant: "'Didot', 'Bodoni MT', 'Playfair Display', Georgia, serif",
  pixel: "'Press Start 2P', 'Courier New', monospace",
};

export function getFontStyle(variant: string, preference: FontPreference): { fontFamily?: string; fontWeight?: string } {
  if (preference === 'drobe') return {};
  const stack = STACKS[preference];
  return { fontFamily: stack, fontWeight: WEIGHTS[variant] ?? '400' };
}