import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '../navigation';
import type { LegalPage } from '../navigation';
import { useTheme, radius, spacing } from '../theme';
import { AppText } from '../components/AppText';

interface LegalScreenProps {
  kind: LegalPage;
}

const LAST_UPDATED = 'December 20, 2026';

const PRIVACY_SECTIONS: Array<{ title: string; body: string[] }> = [
  {
    title: 'What Drobe stores',
    body: [
      'Drobe stores your wardrobe on your device. This includes your profile name, clothing items, clothing photos, outfits, calendar plans, outfit history, chat messages with Drobey, and your app settings.',
      'On the web, this data is stored in your browser using IndexedDB. On iPhone and Android, it is stored in a SQLite database inside the app. There is no account and no cloud copy made by Drobe.',
    ],
  },
  {
    title: 'When data leaves your device',
    body: [
      'Some features use Drobey, the AI assistant. When you use them, Drobe sends the needed data to our API, which forwards it to Google Gemini:',
      '• Clothing photos are sent when you scan a single item or use batch scan.',
      '• Your chat messages are sent when you chat with Drobey.',
      '• A summary of your wardrobe, outfits, plans, and recent wear history is sent when you ask for an outfit or chat.',
      'Our API does not store your wardrobe or photos. It keeps a short-lived, in-memory request counter for each IP address for rate limiting. That counter resets about once a minute.',
      'Google processes the requests under its own privacy terms. If you do not want to use AI features, you can still use the rest of Drobe offline.',
    ],
  },
  {
    title: 'What we do not do',
    body: [
      'Drobe does not sell your data. Drobe does not show ads. Drobe does not include analytics or tracking SDKs. Drobe does not create accounts.',
    ],
  },
  {
    title: 'Photos',
    body: [
      'Clothing photos are stored on your device with your wardrobe data. When you use an AI scan, the photo is sent to our API and then to Google Gemini for analysis. The photo is not kept by our API after the request.',
    ],
  },
  {
    title: 'How to delete your data',
    body: [
      'You can erase all data at any time in Settings by choosing "Reset Drobe". On the web, you can also clear the site data for drobe.freebuff.site in your browser. On a phone, deleting the app removes its stored data.',
      'Device backups made by your operating system may keep a copy until that backup is replaced. Drobe cannot control those backups.',
    ],
  },
  {
    title: 'Children',
    body: [
      'Drobe is not directed to children under 13. Because Drobe keeps data on your device and has no accounts, we do not knowingly collect personal data from anyone. A parent or guardian can delete a child’s data using "Reset Drobe" or by clearing app or browser data.',
    ],
  },
  {
    title: 'Changes to this policy',
    body: [
      'We may update this policy. The "Last updated" date at the top will change. Because Drobe has no accounts, please check this page from time to time. Continued use of Drobe after a change means you accept the updated policy.',
    ],
  },
  {
    title: 'Contact',
    body: [
      'Drobe is an open-source project. There is no company address or support email. Questions and requests can be sent through the project’s GitHub issues page: https://github.com/saidlolelia-eng/drobe/issues',
    ],
  },
];

const TERMS_SECTIONS: Array<{ title: string; body: string[] }> = [
  {
    title: 'What Drobe is',
    body: [
      'Drobe is a free wardrobe organiser. You can store clothing, build outfits, plan what to wear, and chat with Drobey, an AI style assistant.',
    ],
  },
  {
    title: 'AI results can be wrong',
    body: [
      'Clothing recognition, batch scan, outfit suggestions, and chat replies are produced by an AI model. They can be wrong, incomplete, or unsuitable for you. Please check every result before you rely on it. Drobe is not fashion, medical, or safety advice.',
    ],
  },
  {
    title: 'Acceptable use',
    body: [
      'Please use Drobe fairly. Do not upload unlawful, abusive, harmful, or sexual images. Do not try to break, overload, or bypass the service or its rate limits. Do not use automated tools to scrape or spam the service.',
    ],
  },
  {
    title: 'Your content',
    body: [
      'Your photos and wardrobe data stay yours. By using AI features, you give Drobe permission to send the needed photos and text to our API and to Google Gemini so the feature can work. Drobe does not claim ownership of your content.',
    ],
  },
  {
    title: 'Service as is',
    body: [
      'Drobe is provided as is and as available. We do not promise that it will always work, that it is error-free, or that it fits your needs. Batch mode is free today and may become part of a paid Drobe Pro feature later. We will tell you before any charge.',
    ],
  },
  {
    title: 'Limits of liability',
    body: [
      'To the extent allowed by law, Drobe and its contributors are not liable for indirect, incidental, or consequential damages, or for loss of data. Because your data is stored on your device, please back up your device.',
    ],
  },
  {
    title: 'Changes to these terms',
    body: [
      'We may update these terms. The "Last updated" date at the top will change. Continued use of Drobe after a change means you accept the updated terms.',
    ],
  },
  {
    title: 'Governing law',
    body: [
      'Drobe is an open-source project and no governing jurisdiction is stated here. If a court needs one, it is the location of the person running the service.',
    ],
  },
  {
    title: 'Contact',
    body: [
      'Questions about these terms can be sent through the project’s GitHub issues page: https://github.com/saidlolelia-eng/drobe/issues',
    ],
  },
];

export function LegalScreen({ kind }: LegalScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const title = kind === 'privacy' ? 'Privacy Policy' : 'Terms of Service';
  const sections = kind === 'privacy' ? PRIVACY_SECTIONS : TERMS_SECTIONS;
  const otherLabel = kind === 'privacy' ? 'Terms of Service' : 'Privacy Policy';
  const otherKind: LegalPage = kind === 'privacy' ? 'terms' : 'privacy';

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Drobe"
            onPress={() => navigation.back()}
            hitSlop={8}
            style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons name="chevron-back" size={20} color={colors.accentDeep} />
            <AppText variant="smallMedium" color={colors.accentDeep}>
              Back to Drobe
            </AppText>
          </Pressable>
        </View>

        <AppText variant="display" style={{ marginTop: spacing.lg }}>
          {title}
        </AppText>
        <AppText variant="caption" color={colors.textMuted} style={{ marginTop: spacing.xs }}>
          Last updated: {LAST_UPDATED}
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={{ marginTop: spacing.md }}>
          This page explains how Drobe handles your data and the rules for using the app.
        </AppText>

        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <AppText variant="title" style={{ marginBottom: spacing.xs }}>
              {section.title}
            </AppText>
            {section.body.map((paragraph, index) => (
              <AppText key={index} variant="body" color={colors.textSecondary} style={{ marginTop: index === 0 ? 0 : spacing.sm }}>
                {paragraph}
              </AppText>
            ))}
          </View>
        ))}

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open ${otherLabel}`}
            onPress={() => navigation.push({ name: 'legal', kind: otherKind })}
            style={({ pressed }) => [styles.linkRow, { borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
          >
            <AppText variant="smallMedium" color={colors.accentDeep}>
              {otherLabel}
            </AppText>
            <Ionicons name="chevron-forward" size={16} color={colors.accentDeep} />
          </Pressable>
          <AppText variant="caption" color={colors.textMuted} align="center" style={{ marginTop: spacing.md }}>
            Drobe v1.2.7 · Your wardrobe. Reimagined.
          </AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  section: {
    marginTop: spacing.xxl,
  },
  footer: {
    marginTop: spacing.xxxl,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
