import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { DrobeyMascot } from './DrobeyMascot';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: IconName;
  icon?: IconName;
  mascot?: boolean;
  compact?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  actionIcon,
  icon = 'sparkles-outline',
  mascot = false,
  compact = false,
  secondaryLabel,
  onSecondary,
}: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.wrap, { paddingVertical: compact ? 22 : 36 }]}>
      {mascot ? (
        <DrobeyMascot size={compact ? 96 : 124} tile tileColor={colors.accentSoft} />
      ) : (
        <View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}>
          <Ionicons name={icon} size={28} color={colors.accentDeep} />
        </View>
      )}
      <AppText variant="h2" align="center" style={{ marginTop: 16 }}>
        {title}
      </AppText>
      <AppText variant="body" color={colors.textSecondary} align="center" style={{ marginTop: 6, maxWidth: 310 }}>
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <View style={{ marginTop: 20, alignSelf: 'stretch', paddingHorizontal: 12 }}>
          <Button label={actionLabel} icon={actionIcon} onPress={onAction} />
        </View>
      ) : null}
      {secondaryLabel && onSecondary ? (
        <View style={{ marginTop: 8, alignSelf: 'stretch', paddingHorizontal: 12 }}>
          <Button label={secondaryLabel} variant="ghost" size="sm" onPress={onSecondary} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
