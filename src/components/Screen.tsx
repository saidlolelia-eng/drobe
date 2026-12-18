import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme';

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[{ flex: 1, backgroundColor: colors.background }, style]}>{children}</View>;
}

interface ScreenScrollProps {
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  bottomExtra?: number;
  hasNav?: boolean;
  keyboard?: boolean;
  testID?: string;
}

export function ScreenScroll({ children, contentStyle, bottomExtra = 28, hasNav = false, keyboard = false, testID }: ScreenScrollProps) {
  const { colors } = useTheme();
  const bottom = bottomExtra + (hasNav ? 108 : 24);
  const scroll = (
    <ScrollView
      testID={testID}
      style={{ flex: 1 }}
      contentContainerStyle={[{ paddingBottom: bottom, paddingHorizontal: 20 }, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
    >
      {children}
    </ScrollView>
  );
  if (!keyboard) return scroll;
  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
    >
      {scroll}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
