import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { applyColorTheme } from '../lib/themes';

export interface ColorTokens {
  primary: string;
  onPrimary: string;
  background: string;
  surface: string;
  secondaryBg: string;
  elevated: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  accent: string;
  accentSoft: string;
  accentDeep: string;
  onAccent: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  overlay: string;
  navBg: string;
  inputBg: string;
  star: string;
  skeleton: string;
  white: string;
  black: string;
}

export const lightColors: ColorTokens = {
  primary: '#111111',
  onPrimary: '#FFFFFF',
  background: '#FFFFFF',
  surface: '#FFFFFF',
  secondaryBg: '#F5F5F5',
  elevated: '#FFFFFF',
  text: '#222222',
  textSecondary: '#6D6876',
  textMuted: '#9B96A3',
  border: '#ECE9F0',
  accent: '#B9A7E8',
  accentSoft: '#F2EEFB',
  accentDeep: '#6652A0',
  onAccent: '#1C1630',
  danger: '#C94A4A',
  dangerSoft: '#FCECEC',
  success: '#2E8B68',
  successSoft: '#E8F5EF',
  warning: '#A96B1F',
  warningSoft: '#FFF4E4',
  overlay: 'rgba(17, 17, 17, 0.48)',
  navBg: 'rgba(255, 255, 255, 0.97)',
  inputBg: '#F7F6F9',
  star: '#DFAF4B',
  skeleton: '#EFEDF3',
  white: '#FFFFFF',
  black: '#111111',
};

export const darkColors: ColorTokens = {
  primary: '#F5F2FA',
  onPrimary: '#111111',
  background: '#0F0E12',
  surface: '#18171D',
  secondaryBg: '#201F26',
  elevated: '#1D1C23',
  text: '#F3F1F7',
  textSecondary: '#ACA7B7',
  textMuted: '#7D7887',
  border: '#2D2A36',
  accent: '#B9A7E8',
  accentSoft: '#282134',
  accentDeep: '#D2C3F6',
  onAccent: '#1C1630',
  danger: '#F07C7C',
  dangerSoft: '#3A2022',
  success: '#66C9A2',
  successSoft: '#1B2E28',
  warning: '#E6B15E',
  warningSoft: '#332817',
  overlay: 'rgba(0, 0, 0, 0.66)',
  navBg: 'rgba(15, 14, 18, 0.97)',
  inputBg: '#201F26',
  star: '#E6BB5C',
  skeleton: '#26242D',
  white: '#FFFFFF',
  black: '#111111',
};

export const fonts = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
};

const BASE_RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const radius = BASE_RADIUS;

const CORNER_SCALE: Record<string, number> = {
  sharp: 0.4,
  small: 0.7,
  medium: 1,
  large: 1.35,
};

export function radiusFor(corner: string | undefined) {
  const scale = CORNER_SCALE[corner ?? 'medium'] ?? 1;
  const round = (value: number) => (value === 999 ? 999 : Math.max(2, Math.round(value * scale)));
  return {
    sm: round(BASE_RADIUS.sm),
    md: round(BASE_RADIUS.md),
    lg: round(BASE_RADIUS.lg),
    xl: round(BASE_RADIUS.xl),
    pill: 999,
  };
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 36,
};

export const APP_MAX_WIDTH = 520;

export function useTheme() {
  const preference = useAppStore((s) => s.profile.theme);
  const colorTheme = useAppStore((s) => s.profile.colorTheme ?? 'lavender');
  const cornerRadius = useAppStore((s) => s.profile.cornerRadius ?? 'medium');
  const system = useColorScheme();
  const mode = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  const dark = mode === 'dark';
  const base = dark ? darkColors : lightColors;
  return { colors: applyColorTheme(base, colorTheme, dark), dark, mode, preference, colorTheme, cornerRadius, radius: radiusFor(cornerRadius) };
}

export const shadows = {
  card: {
    shadowColor: '#17131F',
    shadowOpacity: 0.07,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  float: {
    shadowColor: '#17131F',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
};
