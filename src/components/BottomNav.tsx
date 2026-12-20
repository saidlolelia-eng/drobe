import type { ComponentProps } from 'react';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TabName } from '../navigation';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { playTab } from '../lib/sounds';
import { motion } from '../lib/motion';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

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
  const { colors, dark, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const activeIndex = Math.max(0, TABS.findIndex((tab) => tab.key === active));
  const indicator = useRef(new Animated.Value(activeIndex)).current;

  useEffect(() => {
    Animated.spring(indicator, {
      toValue: activeIndex,
      damping: motion.spring.damping,
      stiffness: motion.spring.stiffness,
      mass: motion.spring.mass,
      useNativeDriver: false,
    }).start();
  }, [activeIndex, indicator]);

  const tabWidthPercent = 100 / TABS.length;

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
      <Animated.View
        pointerEvents="none"
        style={[
          styles.indicator,
          {
            width: `${tabWidthPercent}%`,
            borderRadius: radius.md,
            backgroundColor: colors.accentSoft,
            left: indicator.interpolate({
              inputRange: [0, TABS.length - 1],
              outputRange: ['0%', `${(TABS.length - 1) * tabWidthPercent}%`],
            }),
          },
        ]}
      />
      {TABS.map((tab) => {
        const selected = tab.key === active;
        const scale = useRef(new Animated.Value(1)).current;
        const onPressIn = () => {
          Animated.spring(scale, { toValue: 0.92, ...motion.springSnappy }).start();
        };
        const onPressOut = () => {
          Animated.spring(scale, { toValue: 1, ...motion.springSnappy }).start();
        };
        return (
          <Animated.View key={tab.key} style={[styles.tab, { transform: [{ scale }] }]}>
            <Pressable
              testID={`nav-${tab.key}`}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={`${tab.label} tab`}
              onPressIn={onPressIn}
              onPressOut={onPressOut}
              onPress={() => {
                if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => undefined);
                playTab();
                onChange(tab.key);
              }}
              style={styles.pressable}
            >
              <View style={[styles.iconPill, { backgroundColor: selected ? colors.accentSoft : 'transparent', borderRadius: radius.md }]}>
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
          </Animated.View>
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
    overflow: 'hidden',
  },
  indicator: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    borderRadius: 18,
    marginHorizontal: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressable: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 2,
    width: '100%',
  },
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});