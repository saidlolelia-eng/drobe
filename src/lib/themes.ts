import type { ColorTokens } from '../theme';
import type { ColorThemeName } from '../types';

export interface ColorThemeOption {
  key: ColorThemeName;
  label: string;
  icon: string;
  preview: string;
  accent: string;
  accentSoft: string;
  accentSoftDark: string;
  accentDeep: string;
  accentDeepDark: string;
  onAccent: string;
  star: string;
}

export const COLOR_THEMES: ColorThemeOption[] = [
  { key: 'lavender', label: 'Lavender', icon: 'flower-outline', preview: '#B9A7E8', accent: '#B9A7E8', accentSoft: '#F2EEFB', accentSoftDark: '#282134', accentDeep: '#6652A0', accentDeepDark: '#D2C3F6', onAccent: '#1C1630', star: '#DFAF4B' },
  { key: 'gold', label: 'Gold', icon: 'star-outline', preview: '#D4AF37', accent: '#D4AF37', accentSoft: '#FBF4DD', accentSoftDark: '#2A2410', accentDeep: '#8A6B12', accentDeepDark: '#E6C97A', onAccent: '#2A2108', star: '#D4AF37' },
  { key: 'diamond', label: 'Diamond', icon: 'diamond-outline', preview: '#7DD3FC', accent: '#7DD3FC', accentSoft: '#EAF7FD', accentSoftDark: '#0B2A3A', accentDeep: '#0369A1', accentDeepDark: '#7DD3FC', onAccent: '#082F49', star: '#93C5FD' },
  { key: 'navy', label: 'Navy', icon: 'boat-outline', preview: '#283C5C', accent: '#4D6E94', accentSoft: '#E7EDF5', accentSoftDark: '#151E2E', accentDeep: '#1E3352', accentDeepDark: '#9FB4D0', onAccent: '#F5F7FB', star: '#E5C35A' },
  { key: 'rose', label: 'Rose', icon: 'heart-outline', preview: '#E88AA8', accent: '#E88AA8', accentSoft: '#FCEAF0', accentSoftDark: '#2A1018', accentDeep: '#A8325A', accentDeepDark: '#F2A0BB', onAccent: '#2A0E18', star: '#F2C94C' },
  { key: 'emerald', label: 'Emerald', icon: 'leaf-outline', preview: '#3FA87A', accent: '#3FA87A', accentSoft: '#E7F5EE', accentSoftDark: '#0D2A1E', accentDeep: '#1F6B4A', accentDeepDark: '#8FD4B0', onAccent: '#0D2A1E', star: '#D4AF37' },
  { key: 'sunset', label: 'Sunset', icon: 'sunny-outline', preview: '#E8835A', accent: '#E8835A', accentSoft: '#FCEDE6', accentSoftDark: '#2A1208', accentDeep: '#A8431F', accentDeepDark: '#F2A88A', onAccent: '#2A1208', star: '#F2C94C' },
  { key: 'mint', label: 'Mint', icon: 'water-outline', preview: '#4FB7A8', accent: '#4FB7A8', accentSoft: '#E6F6F3', accentSoftDark: '#0A2622', accentDeep: '#1F7A6F', accentDeepDark: '#8FE0D4', onAccent: '#0A2622', star: '#DFAF4B' },
];

export function getColorTheme(key: ColorThemeName): ColorThemeOption {
  return COLOR_THEMES.find((theme) => theme.key === key) ?? COLOR_THEMES[0];
}

export function applyColorTheme(colors: ColorTokens, key: ColorThemeName, dark = false): ColorTokens {
  const theme = getColorTheme(key);
  return {
    ...colors,
    accent: theme.accent,
    accentSoft: dark ? theme.accentSoftDark : theme.accentSoft,
    accentDeep: dark ? theme.accentDeepDark : theme.accentDeep,
    onAccent: theme.onAccent,
    star: theme.star,
  };
}
