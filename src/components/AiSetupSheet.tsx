import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Sheet } from './Sheet';

interface AiSetupSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function AiSetupSheet({ visible, onClose }: AiSetupSheetProps) {
  const { colors } = useTheme();
  const aiStatus = useAppStore((s) => s.aiStatus);
  const refreshAiStatus = useAppStore((s) => s.refreshAiStatus);
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      await refreshAiStatus();
    } finally {
      setChecking(false);
    }
  };

  return (
    <Sheet visible={visible} onClose={onClose} title="Connect Drobey AI" subtitle="A free Google AI Studio key turns on photo analysis, chat and AI outfit picks.">
      <View
        style={[
          styles.status,
          {
            backgroundColor: aiStatus.configured ? colors.successSoft : aiStatus.reachable ? colors.warningSoft : colors.dangerSoft,
          },
        ]}
      >
        <Ionicons
          name={aiStatus.configured ? 'checkmark-circle' : aiStatus.reachable ? 'key-outline' : 'cloud-offline-outline'}
          size={22}
          color={aiStatus.configured ? colors.success : aiStatus.reachable ? colors.warning : colors.danger}
        />
        <View style={{ flex: 1 }}>
          <AppText variant="subtitle">
            {aiStatus.configured
              ? 'Drobey AI is connected'
              : aiStatus.reachable
                ? 'Server is running, but no AI key is set'
                : 'Styling server is offline'}
          </AppText>
          <AppText variant="small" color={colors.textSecondary}>
            {aiStatus.configured
              ? `${aiStatus.provider ?? 'AI provider'} · ${aiStatus.textModel ?? 'model ready'}`
              : aiStatus.reachable
                ? 'Add GEMINI_API_KEY to server/.env, then restart the server.'
                : aiStatus.message ?? 'Start the server with "npm run server".'}
          </AppText>
        </View>
      </View>

      <View style={styles.steps}>
        <AppText variant="label" color={colors.textSecondary}>
          How to connect
        </AppText>
        <Step n={1} text="Go to Google AI Studio at aistudio.google.com/apikey and make a free API key. No card is needed." />
        <Step n={2} text="In the project folder, copy server/.env.example to server/.env. Paste the key into server/.env as GEMINI_API_KEY." />
        <Step n={3} text="Restart the server with npm run server, then tap Check connection below." />
      </View>

      <View style={[styles.note, { backgroundColor: colors.accentSoft }]}>
        <Ionicons name="shield-checkmark-outline" size={18} color={colors.accentDeep} />
        <AppText variant="small" color={colors.accentDeep} style={{ flex: 1 }}>
          Drobey AI uses Google Gemini. The key stays on your server and is never bundled into the app. Until it is set, Drobey AI stays off and the app says so. Manual closet tools and local outfit matching keep working.
        </AppText>
      </View>

      <Button
        label={checking ? 'Checking…' : 'Check connection'}
        icon="refresh-outline"
        variant="secondary"
        loading={checking}
        onPress={() => void check()}
      />
    </Sheet>
  );
}

function Step({ n, text }: { n: number; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.stepRow}>
      <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
        <AppText variant="caption" color={colors.onPrimary} style={{ fontFamily: 'DMSans_700Bold' }}>
          {n}
        </AppText>
      </View>
      <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
  },
  steps: {
    gap: 10,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  note: {
    flexDirection: 'row',
    gap: 9,
    padding: 13,
    borderRadius: 16,
    alignItems: 'flex-start',
  },
});
