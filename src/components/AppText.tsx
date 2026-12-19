import type { ReactNode } from 'react';
import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../theme';
import { useAppStore } from '../store/useAppStore';
import { getFontStyle } from '../lib/fonts';

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'title'
  | 'subtitle'
  | 'body'
  | 'bodyMedium'
  | 'small'
  | 'smallMedium'
  | 'caption'
  | 'label'
  | 'eyebrow'
  | 'button';

const VARIANTS: Record<TextVariant, TextStyle> = {
  display: { fontFamily: 'Fraunces_600SemiBold', fontSize: 38, lineHeight: 43, letterSpacing: -0.6 },
  h1: { fontFamily: 'Fraunces_600SemiBold', fontSize: 30, lineHeight: 36, letterSpacing: -0.4 },
  h2: { fontFamily: 'Fraunces_600SemiBold', fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  title: { fontFamily: 'DMSans_600SemiBold', fontSize: 18, lineHeight: 24, letterSpacing: -0.1 },
  subtitle: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, lineHeight: 21 },
  body: { fontFamily: 'DMSans_400Regular', fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: 'DMSans_500Medium', fontSize: 15, lineHeight: 22 },
  small: { fontFamily: 'DMSans_400Regular', fontSize: 13, lineHeight: 19 },
  smallMedium: { fontFamily: 'DMSans_500Medium', fontSize: 13, lineHeight: 19 },
  caption: { fontFamily: 'DMSans_500Medium', fontSize: 12, lineHeight: 16 },
  label: { fontFamily: 'DMSans_600SemiBold', fontSize: 12, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase' },
  eyebrow: { fontFamily: 'DMSans_700Bold', fontSize: 11, lineHeight: 14, letterSpacing: 1.5, textTransform: 'uppercase' },
  button: { fontFamily: 'DMSans_600SemiBold', fontSize: 15, lineHeight: 20 },
};

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  children?: ReactNode;
  align?: TextStyle['textAlign'];
}

export function AppText({ variant = 'body', color, align, style, children, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const fontPreference = useAppStore((s) => s.profile.font ?? 'drobe');
  const fontStyle = getFontStyle(variant, fontPreference) as any;
  return (
    <Text
      {...rest}
      style={[styles.base, VARIANTS[variant], fontStyle, { color: color ?? colors.text }, align ? { textAlign: align } : null, style]}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
