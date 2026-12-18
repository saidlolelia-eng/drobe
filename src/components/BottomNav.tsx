import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TabName } from '../navigation';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { playTab } from '../lib/sounds';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: Array<{ key: TabName; label: string; icon: IconName; active: IconName }> = [
  { key: 'home', label: 'Home', icon: 'home-outline', active: 'home' },
  { key: 'closet', label: 'Closet', icon: 'shirt-outline', active: 'shirt' },
  { key: 'outfits', label: 'Outfits', icon: 'albums-outline', active: 'albums' },
  { key: 'calendar', label: 'Calendar', icon: 'calendar-outline', active: 'calendar' },
  { key: 'drobey', label: 'Drobey', icon: 'sparkles-outline', active: 'sparkles' },
];

interface BottomNavProps {
  active: TabName;
  onChange: (tab: TabName) => void;
}

export function BottomNav({ active, onChange }: BottomNavProps) {
  const { colors, dark } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: colors.navBg,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, 8),
          shadowColor: '#000',
          shadowOpacity: dark ? 0.35 : 0.08,
        },
      ]}
    >
      {TABS.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            testID={`nav-${tab.key}`}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`${tab.label} tab`}
            onPress={() => { playTab(); onChange(tab.key); }}
            style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.65 : 1 }]}
          >
            <View style={[styles.iconPill, { backgroundColor: selected ? colors.accentSoft : 'transparent' }]}>
              <Ionicons name={selected ? tab.active : tab.icon} size={21} color={selected ? colors.accentDeep : colors.textMuted} />
            </View>
            <AppText
              variant="caption"
              color={selected ? colors.text : colors.textMuted}
              style={{ fontSize: 11, fontFamily: selected ? 'DMSans_600SemiBold' : 'DMSans_500Medium' }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 6,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 2,
  },
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
