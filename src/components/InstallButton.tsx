import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius } from '../theme';
import {
  detectInstallGuide,
  getDeviceInfo,
  hasInstallPrompt,
  isStandaloneWeb,
  normalizeInstallPromptOutcome,
  shouldShowInstallButton,
} from '../lib/installGuide';
import { AppText } from './AppText';

interface InstallButtonProps {
  compact?: boolean;
  testID?: string;
}

export function InstallButton({ compact = false, testID = 'install-button' }: InstallButtonProps) {
  const { colors } = useTheme();
  const openInstallGuide = useAppStore((s) => s.openInstallGuide);
  const showToast = useAppStore((s) => s.showToast);

  const [promptEvent, setPromptEvent] = useState<any>(null);
  const [accepted, setAccepted] = useState(false);
  const [installed, setInstalled] = useState(() => isStandaloneWeb());

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const beforeInstallPrompt = (event: any) => {
      if (typeof event?.preventDefault === 'function') event.preventDefault();
      setPromptEvent(event);
    };
    const appInstalled = () => {
      setAccepted(true);
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', beforeInstallPrompt);
    window.addEventListener('appinstalled', appInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', beforeInstallPrompt);
      window.removeEventListener('appinstalled', appInstalled);
    };
  }, []);

  if (!shouldShowInstallButton({ installed, accepted })) return null;

  const onPress = async () => {
    const event = promptEvent;
    if (event && typeof event.prompt === 'function') {
      setPromptEvent(null);
      try {
        event.prompt();
        const choice = await event.userChoice;
        if (normalizeInstallPromptOutcome(choice) === 'accepted') {
          setAccepted(true);
          setInstalled(true);
          showToast('Drobe is installed. Open it from your home screen.', 'success');
        }
      } catch {
        openInstallGuide(false);
      }
      return;
    }
    // No browser prompt: open the guide on this device's steps.
    void detectInstallGuide(getDeviceInfo());
    openInstallGuide(false);
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel="Install Drobe"
      onPress={() => void onPress()}
      style={({ pressed }) => [
        styles.button,
        compact ? styles.compact : styles.full,
        { backgroundColor: colors.accent, opacity: pressed ? 0.82 : 1 },
      ]}
    >
      <Ionicons name="download-outline" size={compact ? 15 : 17} color={colors.onAccent} />
      <AppText
        variant="smallMedium"
        color={colors.onAccent}
        style={{ fontFamily: 'DMSans_600SemiBold' }}
      >
        Install
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
  },
  compact: {
    minHeight: 32,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  full: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});