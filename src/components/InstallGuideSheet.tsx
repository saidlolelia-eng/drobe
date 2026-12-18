import { useEffect, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius } from '../theme';
import { detectInstallGuide, getDeviceInfo, orderedGuides, type InstallGuideId } from '../lib/installGuide';
import { AppText } from './AppText';
import { Button } from './Button';
import { Sheet } from './Sheet';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function InstallGuideSheet() {
  const { colors } = useTheme();
  const visible = useAppStore((s) => s.installGuideVisible);
  const auto = useAppStore((s) => s.installGuideAuto);
  const closeInstallGuide = useAppStore((s) => s.closeInstallGuide);

  const detected = detectInstallGuide(getDeviceInfo());
  const guides = orderedGuides(detected);
  const [selected, setSelected] = useState<InstallGuideId>(detected);

  useEffect(() => {
    if (visible) setSelected(detected);
  }, [visible, detected]);

  const guide = guides.find((item) => item.id === selected) ?? guides[0];
  const isDetected = guide.id === detected;

  return (
    <Sheet
      visible={visible}
      onClose={closeInstallGuide}
      title="Add Drobe to your home screen"
      subtitle="Use Drobe like an app, with its own icon and full screen."
      testID="install-guide-sheet"
    >
      <AppText variant="small" color={colors.textSecondary}>
        We picked the steps for your device. Tap another device to switch.
      </AppText>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
        accessibilityRole="tablist"
      >
        {guides.map((item) => {
          const active = item.id === selected;
          const forYou = item.id === detected;
          return (
            <Pressable
              key={item.id}
              testID={`install-guide-tab-${item.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}${forYou ? ', your device' : ''}`}
              accessibilityState={{ selected: active }}
              onPress={() => setSelected(item.id)}
              style={({ pressed }) => [
                styles.tab,
                {
                  backgroundColor: active ? colors.accent : colors.secondaryBg,
                  borderColor: active ? colors.accentDeep : forYou ? colors.accent : colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              {forYou ? (
                <View style={[styles.tabDot, { backgroundColor: active ? colors.onAccent : colors.accentDeep }]} />
              ) : null}
              <AppText
                variant="smallMedium"
                color={active ? colors.onAccent : colors.text}
                numberOfLines={1}
              >
                {item.tabLabel}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View
        testID="install-guide-card"
        style={[
          styles.card,
          {
            backgroundColor: isDetected ? colors.accentSoft : colors.secondaryBg,
            borderColor: isDetected ? colors.accent : colors.border,
            borderWidth: isDetected ? 1.5 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: isDetected ? colors.accent : colors.elevated },
            ]}
          >
            <Ionicons
              name={guide.icon as IconName}
              size={22}
              color={isDetected ? colors.onAccent : colors.accentDeep}
            />
          </View>
          <View style={{ flex: 1 }}>
            {isDetected ? (
              <AppText testID="install-guide-current" variant="eyebrow" color={colors.accentDeep}>
                YOUR DEVICE
              </AppText>
            ) : (
              <AppText variant="eyebrow" color={colors.textMuted}>
                HOW TO ADD IT
              </AppText>
            )}
            <AppText variant="title" style={{ marginTop: 3 }}>
              {guide.title}
            </AppText>
          </View>
        </View>

        {guide.note ? (
          <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 12 }}>
            {guide.note}
          </AppText>
        ) : null}

        <View style={{ gap: 13, marginTop: guide.note ? 16 : 14 }}>
          {guide.steps.map((step, index) => (
            <View key={`${guide.id}-${index}`} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: colors.accent }]}>
                <AppText variant="smallMedium" color={colors.onAccent} style={{ fontFamily: 'DMSans_700Bold' }}>
                  {index + 1}
                </AppText>
              </View>
              <AppText variant="body" style={{ flex: 1 }}>
                {step}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        {auto ? (
          <View style={{ flex: 1 }}>
            <Button label="Skip" variant="secondary" onPress={closeInstallGuide} testID="install-guide-skip" />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Button label="Done" variant="accent" onPress={closeInstallGuide} testID="install-guide-done" />
        </View>
      </View>
      <AppText variant="caption" color={colors.textMuted} align="center">
        You can open this guide again from Settings.
      </AppText>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
    paddingRight: 4,
  },
  tab: {
    minHeight: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  card: {
    borderRadius: radius.xl,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
});
