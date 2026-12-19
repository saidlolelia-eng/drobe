import type { ColorTokens } from '../theme';
import type { ColorThemeName } from '../types';

export interface ColorThemeOption {
  key: ColorThemeName;
  label: string;
  icon: string;
  preview: string;
  accent: string;
  accentSoft: string;
  accentDeep: string;
  onAccent: string;
  star: string;
}

export const COLOR_THEMES: ColorThemeOption[] = [
  { key: 'lavender', label: 'Lavender', icon: 'flower-outline', preview: '#B9A7E8', accent: '#B9A7E8', accentSoft: '#F2EEFB', accentDeep: '#6652A0', onAccent: '#1C1630', star: '#DFAF4B' },
  { key: 'gold', label: 'Gold', icon: 'star-outline', preview: '#D4AF37', accent: '#D4AF37', accentSoft: '#FBF4DD', accentDeep: '#8A6B12', onAccent: '#2A2108', star: '#D4AF37' },
  { key: 'diamond', label: 'Diamond', icon: 'diamond-outline', preview: '#7DD3FC', accent: '#7DD3FC', accentSoft: '#EAF7FD', accentDeep: '#0369A1', onAccent: '#082F49', star: '#93C5FD' },
  { key: 'navy', label: 'Navy', icon: 'boat-outline', preview: '#283C5C', accent: '#4D6E94', accentSoft: '#E7EDF5', accentDeep: '#1E3352', onAccent: '#F5F7FB', star: '#E5C35A' },
  { key: 'rose', label: 'Rose', icon: 'heart-outline', preview: '#E88AA8', accent: '#E88AA8', accentSoft: '#FCEAF0', accentDeep: '#A8325A', onAccent: '#2A0E18', star: '#F2C94C' },
  { key: 'emerald', label: 'Emerald', icon: 'leaf-outline', preview: '#3FA87A', accent: '#3FA87A', accentSoft: '#E7F5EE', accentDeep: '#1F6B4A', onAccent: '#0D2A1E', star: '#D4AF37' },
  { key: 'sunset', label: 'Sunset', icon: 'sunny-outline', preview: '#E8835A', accent: '#E8835A', accentSoft: '#FCEDE6', accentDeep: '#A8431F', onAccent: '#2A1208', star: '#F2C94C' },
  { key: 'mint', label: 'Mint', icon: 'water-outline', preview: '#4FB7A8', accent: '#4FB7A8', accentSoft: '#E6F6F3', accentDeep: '#1F7A6F', onAccent: '#0A2622', star: '#DFAF4B' },
];

export function getColorTheme(key: ColorThemeName): ColorThemeOption {
  return COLOR_THEMES.find((theme) => theme.key === key) ?? COLOR_THEMES[0];
}

export function applyColorTheme(colors: ColorTokens, key: ColorThemeName): ColorTokens {
  const theme = getColorTheme(key);
  return {
    ...colors,
    accent: theme.accent,
    accentSoft: theme.accentSoft,
    accentDeep: theme.accentDeep,
    onAccent: theme.onAccent,
    star: theme.star,
  };
}