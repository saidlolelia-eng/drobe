import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { AppText } from './AppText';

type IconName = ComponentProps<typeof Ionicons>['name'];

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  swatch?: string;
  small?: boolean;
  disabled?: boolean;
  testID?: string;
}

export function Chip({ label, selected = false, onPress, icon, swatch, small = false, disabled = false, testID }: ChipProps) {
  const { colors, radius } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: selected ? colors.primary : colors.inputBg,
          borderColor: selected ? colors.primary : colors.border,
          paddingVertical: small ? 7 : 9,
          paddingHorizontal: small ? 11 : 14,
          borderRadius: radius.lg,
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {swatch ? (
        <View
          style={[
            styles.swatch,
            { backgroundColor: swatch, borderColor: selected ? 'rgba(255,255,255,0.35)' : colors.border },
          ]}
        />
      ) : icon ? (
        <Ionicons name={icon} size={small ? 13 : 15} color={selected ? colors.onPrimary : colors.textSecondary} />
      ) : null}
      <AppText
        variant="smallMedium"
        color={selected ? colors.onPrimary : colors.text}
        style={{ fontSize: small ? 12 : 13 }}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  swatch: {
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 1,
  },
});
