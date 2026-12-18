import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme';
import type { ThemePreference } from '../types';
import { APP_VERSION } from '../lib/constants';
import { AppText } from './AppText';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { InputField } from './InputField';
import { Sheet } from './Sheet';

interface SettingsSheetProps {
  visible: boolean;
  onClose: () => void;
  onOpenAiSetup?: () => void;
}

const THEME_OPTIONS: Array<{ key: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export function SettingsSheet({ visible, onClose, onOpenAiSetup }: SettingsSheetProps) {
  const { colors } = useTheme();
  const profile = useAppStore((s) => s.profile);
  const aiStatus = useAppStore((s) => s.aiStatus);
  const items = useAppStore((s) => s.items);
  const outfits = useAppStore((s) => s.outfits);
  const plans = useAppStore((s) => s.plans);
  const setProfileName = useAppStore((s) => s.setProfileName);
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const resetApp = useAppStore((s) => s.resetApp);
  const refreshAiStatus = useAppStore((s) => s.refreshAiStatus);
  const showToast = useAppStore((s) => s.showToast);
  const openInstallGuide = useAppStore((s) => s.openInstallGuide);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const setSoundEnabled = useAppStore((s) => s.setSoundEnabled);

  const [name, setName] = useState(profile.name);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(profile.name);
      void refreshAiStatus();
    }
  }, [visible, profile.name, refreshAiStatus]);

  const saveName = () => {
    setProfileName(name);
    showToast('Your name has been updated.', 'success');
  };

  const doReset = async () => {
    setConfirmReset(false);
    await resetApp();
    onClose();
  };

  const openInstall = () => {
    onClose();
    setTimeout(() => openInstallGuide(false), 320);
  };

  return (
    <>
      <Sheet visible={visible} onClose={onClose} title="Settings" subtitle="Make Drobe feel like yours.">
        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            YOUR NAME
          </AppText>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}>
              <InputField value={name} onChangeText={setName} placeholder="What should Drobey call you?" maxLength={30} autoCapitalize="words" />
            </View>
            <Button label="Save" size="md" fullWidth={false} onPress={saveName} />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            APPEARANCE
          </AppText>
          <View style={styles.themeRow}>
            {THEME_OPTIONS.map((option) => {
              const selected = profile.theme === option.key;
              return (
                <Pressable
                  key={option.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setThemePreference(option.key)}
                  style={[
                    styles.themeOption,
                    {
                      backgroundColor: selected ? colors.primary : colors.inputBg,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Ionicons name={option.icon} size={18} color={selected ? colors.onPrimary : colors.textSecondary} />
                  <AppText variant="smallMedium" color={selected ? colors.onPrimary : colors.text}>
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            APP
          </AppText>
          <Pressable
            testID="settings-install"
            accessibilityRole="button"
            accessibilityLabel="Add Drobe to your home screen"
            onPress={openInstall}
            style={({ pressed }) => [
              styles.installRow,
              { backgroundColor: colors.accentSoft, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={[styles.installIcon, { backgroundColor: colors.accent }]}>
              <Ionicons name="download-outline" size={18} color={colors.onAccent} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Add to home screen</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                See the steps for your phone, tablet or computer.
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            DROBEY AI
          </AppText>
          <View style={[styles.aiRow, { backgroundColor: aiStatus.configured ? colors.successSoft : colors.secondaryBg, borderColor: colors.border }]}>
            <View style={[styles.aiDot, { backgroundColor: aiStatus.configured ? colors.success : aiStatus.reachable ? colors.warning : colors.danger }]} />
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">
                {aiStatus.configured ? 'Connected' : aiStatus.reachable ? 'Needs an API key' : 'Styling server offline'}
              </AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {aiStatus.configured
                  ? `${aiStatus.provider ?? 'AI provider'} · ${aiStatus.textModel ?? 'ready'}`
                  : aiStatus.configured === false && aiStatus.reachable
                    ? 'Photo analysis, chat and AI outfit picks are off until a key is set.'
                    : 'Start the server to check its status.'}
              </AppText>
            </View>
            {onOpenAiSetup ? (
              <Button label="Set up" size="sm" variant="secondary" fullWidth={false} onPress={onOpenAiSetup} />
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            SOUND
          </AppText>
          <Pressable
            testID="settings-sound"
            accessibilityRole="switch"
            accessibilityState={{ checked: soundEnabled }}
            onPress={() => setSoundEnabled(!soundEnabled)}
            style={({ pressed }) => [
              styles.installRow,
              { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={[styles.installIcon, { backgroundColor: colors.accentSoft }]}>
              <Ionicons name={soundEnabled ? 'volume-high-outline' : 'volume-mute-outline'} size={18} color={colors.accentDeep} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Sound effects</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                {soundEnabled ? 'On' : 'Off'} · quiet taps and ticks.
              </AppText>
            </View>
            <Ionicons name={soundEnabled ? 'toggle' : 'toggle-outline'} size={24} color={soundEnabled ? colors.accentDeep : colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            WHAT'S NEW IN 1.2.1
          </AppText>
          <View style={[styles.dataCard, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <Ionicons name="sparkles-outline" size={20} color={colors.accentDeep} />
            <View style={{ flex: 1, gap: 4 }}>
              <AppText variant="smallMedium">New 3D closet mode</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Your clothes inside a real 3D closet you can drag and explore.
              </AppText>
              <AppText variant="smallMedium">Slider renamed</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                The old ring view is now called Slider.
              </AppText>
              <AppText variant="smallMedium">Smoother UI</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Premium animations and click sounds.
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" color={colors.textSecondary}>
            YOUR DATA
          </AppText>
          <View style={[styles.dataCard, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <Ionicons name="phone-portrait-outline" size={20} color={colors.accentDeep} />
            <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
              {items.length} pieces, {outfits.length} outfits and {plans.length} planned {plans.length === 1 ? 'day' : 'days'} are stored on this device only.
            </AppText>
          </View>
          <Button
            label="Reset Drobe"
            icon="refresh-outline"
            variant="outline"
            labelColor={colors.danger}
            onPress={() => setConfirmReset(true)}
            testID="settings-reset"
          />
          <AppText variant="caption" color={colors.textMuted} align="center">
            Drobe v{APP_VERSION} · Your wardrobe. Reimagined.
          </AppText>
        </View>
      </Sheet>

      <ConfirmDialog
        visible={confirmReset}
        title="Reset Drobe?"
        message="This erases your closet, outfits, plans and chat from this device, then starts onboarding again. It cannot be undone."
        confirmLabel="Erase everything"
        icon="warning-outline"
        onConfirm={() => void doReset()}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeOption: {
    flex: 1,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  aiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    borderWidth: 1,
    padding: 13,
  },
  aiDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dataCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
  },
  installRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 13,
  },
  installIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
