import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { InstallButton } from './InstallButton';

interface ScreenHeaderProps {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  onBack?: () => void;
  right?: ReactNode;
  large?: boolean;
}

export function ScreenHeader({ title, subtitle, eyebrow, onBack, right, large = false }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  if (onBack) {
    return (
      <View style={[styles.stackHeader, { paddingTop: insets.top + 8, backgroundColor: colors.background }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={8}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: colors.secondaryBg, opacity: pressed ? 0.65 : 1 },
          ]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <AppText variant="title" numberOfLines={1} style={styles.stackTitle}>
          {title ?? ''}
        </AppText>
        <View style={styles.stackRight}>
          <InstallButton compact />
          {right}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.tabHeader, { paddingTop: insets.top + 14, backgroundColor: colors.background }]}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          {eyebrow ? (
            <AppText variant="eyebrow" color={colors.accentDeep} style={{ marginBottom: 4 }}>
              {eyebrow}
            </AppText>
          ) : null}
          {title ? (
            <AppText variant={large ? 'display' : 'h1'} numberOfLines={1}>
              {title}
            </AppText>
          ) : null}
        </View>
        <View style={styles.rightRow}>
          <InstallButton compact />
          {right}
        </View>
      </View>
      {subtitle ? (
        <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 4 }}>
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tabHeader: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 44,
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stackTitle: {
    flex: 1,
    textAlign: 'center',
  },
  stackRight: {
    minWidth: 40,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
