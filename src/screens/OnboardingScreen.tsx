import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, spacing } from '../theme';
import type { ThemePreference } from '../types';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { DrobeyMascot } from '../components/DrobeyMascot';
import { InputField } from '../components/InputField';

const THEME_OPTIONS: Array<{ key: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

export function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { colors, dark } = useTheme();
  const navigation = useNavigation();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const seedDemoCloset = useAppStore((s) => s.seedDemoCloset);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [themePref, setThemePref] = useState<ThemePreference>(dark ? 'dark' : 'light');

  const finish = (action: 'home' | 'add' | 'demo') => {
    completeOnboarding(name, themePref);
    if (action === 'demo') {
      seedDemoCloset();
      navigation.navigateTab('home');
      showToast('Demo closet added. Explore, edit or delete anything.', 'success');
      return;
    }
    navigation.navigateTab('home');
    if (action === 'add') {
      navigation.push({ name: 'add-item' });
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <AppText variant="eyebrow" color={colors.accentDeep}>
          DROBE
        </AppText>
        <View style={styles.topRight}>
          {step > 0 ? (
            <Pressable onPress={() => setStep((s) => Math.max(0, s - 1))} hitSlop={8} accessibilityRole="button" accessibilityLabel="Previous step">
              <AppText variant="smallMedium" color={colors.textSecondary}>
                Back
              </AppText>
            </Pressable>
          ) : (
            <View />
          )}
          <AppText variant="caption" color={colors.textMuted}>
            {step + 1} / 3
          </AppText>
        </View>
      </View>

      {step === 0 ? (
        <View style={styles.stepWrap}>
          <ScrollView contentContainerStyle={styles.stepScroll} showsVerticalScrollIndicator={false}>
            <View style={[styles.heroArt, { backgroundColor: colors.accentSoft, borderColor: colors.border }]}>
              <View style={[styles.blob, { backgroundColor: dark ? '#352C48' : '#E3D9F9' }]} />
              <DrobeyMascot size={242} />
              <View style={[styles.helloBubble, { backgroundColor: colors.elevated, borderColor: colors.border }]}>
                <View style={[styles.onlineDot, { backgroundColor: colors.success }]} />
                <AppText variant="smallMedium">Hi, I&apos;m Drobey</AppText>
              </View>
              <View style={[styles.sparkle, { top: 28, right: 28 }]}>
                <Ionicons name="sparkles" size={20} color={colors.accentDeep} />
              </View>
            </View>

            <View style={{ marginTop: 28 }}>
              <AppText variant="display">Your wardrobe.</AppText>
              <AppText variant="display" color={colors.accentDeep}>
                Reimagined.
              </AppText>
              <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 12, maxWidth: 360 }}>
                Snap your clothes, build outfits, and let Drobey style you from the pieces you already own.
              </AppText>
            </View>

            <View style={styles.featureRow}>
              <MiniFeature icon="camera-outline" label="Snap it" />
              <MiniFeature icon="sparkles-outline" label="Style it" />
              <MiniFeature icon="calendar-outline" label="Plan it" />
            </View>
          </ScrollView>
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Button label="Get started" iconRight="arrow-forward" size="lg" onPress={() => setStep(1)} />
          </View>
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.stepWrap}>
          <ScrollView contentContainerStyle={styles.stepScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.stepTwoHero}>
              <DrobeyMascot size={132} tile tileColor={colors.accentSoft} />
              <View style={{ flex: 1 }}>
                <AppText variant="eyebrow" color={colors.accentDeep}>
                  MEET YOUR STYLIST
                </AppText>
                <AppText variant="h1" style={{ marginTop: 4 }}>
                  Say hi to Drobey.
                </AppText>
                <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 6 }}>
                  A little fashion friend who knows every piece in your closet.
                </AppText>
              </View>
            </View>

            <View style={styles.listCard}>
              <FeatureRow
                icon="scan-outline"
                title="Recognizes your clothes"
                text="Take a photo and Drobey fills in the category, color, pattern and season. You can edit anything."
              />
              <FeatureRow
                icon="shirt-outline"
                title="Styles real outfits"
                text="Every suggestion uses only pieces you own, matched to your weather, occasion and mood."
              />
              <FeatureRow
                icon="chatbubble-ellipses-outline"
                title="Chats like a friend"
                text="Ask what to wear, what goes with your jeans, or what to pack for a trip."
                last
              />
            </View>

            <View style={{ marginTop: 22, gap: 8 }}>
              <InputField
                label="WHAT SHOULD DROBEY CALL YOU?"
                value={name}
                onChangeText={setName}
                placeholder="Your name or nickname"
                autoCapitalize="words"
                maxLength={30}
                helper="Optional — Drobey will say “friend” if you skip it."
                testID="onboarding-name"
              />
            </View>

            <View style={{ marginTop: 22 }}>
              <AppText variant="label" color={colors.textSecondary} style={{ marginBottom: 10 }}>
                CHOOSE YOUR LOOK
              </AppText>
              <View style={styles.themeRow}>
                {THEME_OPTIONS.map((option) => {
                  const selected = themePref === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setThemePref(option.key)}
                      style={[
                        styles.themeOption,
                        {
                          backgroundColor: selected ? colors.primary : colors.inputBg,
                          borderColor: selected ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Ionicons name={option.icon} size={19} color={selected ? colors.onPrimary : colors.textSecondary} />
                      <AppText variant="smallMedium" color={selected ? colors.onPrimary : colors.text}>
                        {option.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Button label="Almost there" iconRight="arrow-forward" size="lg" onPress={() => setStep(2)} />
          </View>
        </View>
      ) : null}

      {step === 2 ? (
        <View style={styles.stepWrap}>
          <ScrollView contentContainerStyle={styles.stepScroll} showsVerticalScrollIndicator={false}>
            <AppText variant="eyebrow" color={colors.accentDeep}>
              ONE LAST THING
            </AppText>
            <AppText variant="h1" style={{ marginTop: 6 }}>
              Let&apos;s fill your closet.
            </AppText>
            <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 8, maxWidth: 370 }}>
              Add your first piece and Drobey will start learning your style. One photo is enough to begin.
            </AppText>

            <Pressable
              testID="onboarding-add-first"
              accessibilityRole="button"
              onPress={() => finish('add')}
              style={({ pressed }) => [
                styles.primaryOption,
                { backgroundColor: colors.primary, opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <View style={[styles.optionIcon, { backgroundColor: colors.accent }]}>
                <Ionicons name="camera-outline" size={24} color={colors.onAccent} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="title" color={colors.onPrimary}>
                  Add my first piece
                </AppText>
                <AppText variant="small" color={colors.onPrimary} style={{ opacity: 0.7, marginTop: 2 }}>
                  Take a photo or choose one from your gallery.
                </AppText>
              </View>
              <Ionicons name="arrow-forward" size={20} color={colors.onPrimary} />
            </Pressable>

            <Pressable
              testID="onboarding-demo"
              accessibilityRole="button"
              onPress={() => finish('demo')}
              style={({ pressed }) => [
                styles.secondaryOption,
                { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <View style={[styles.optionIcon, { backgroundColor: colors.accentSoft }]}>
                <Ionicons name="sparkles-outline" size={23} color={colors.accentDeep} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="title">Explore with a demo closet</AppText>
                <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  Start with 10 sample pieces and 4 outfits. Edit or delete them anytime.
                </AppText>
              </View>
              <Ionicons name="chevron-forward" size={19} color={colors.textMuted} />
            </Pressable>

            <View style={[styles.tipCard, { backgroundColor: colors.accentSoft }]}>
              <DrobeyMascot size={50} />
              <AppText variant="small" color={colors.accentDeep} style={{ flex: 1 }}>
                Tip: lay the piece flat on a plain surface in good light. Drobey sees colors and details much better that way.
              </AppText>
            </View>
          </ScrollView>
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Button label="I'll add clothes later" variant="ghost" onPress={() => finish('home')} testID="onboarding-later" />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function MiniFeature({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.miniFeature, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
      <Ionicons name={icon} size={17} color={colors.accentDeep} />
      <AppText variant="smallMedium">{label}</AppText>
    </View>
  );
}

function FeatureRow({
  icon,
  title,
  text,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  last?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.featureRowItem, !last ? { borderBottomWidth: 1, borderBottomColor: colors.border } : null]}>
      <View style={[styles.featureIcon, { backgroundColor: colors.accentSoft }]}>
        <Ionicons name={icon} size={20} color={colors.accentDeep} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="subtitle">{title}</AppText>
        <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
          {text}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    height: 44,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stepWrap: {
    flex: 1,
  },
  stepScroll: {
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 28,
  },
  heroArt: {
    height: 286,
    borderRadius: 34,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: 24,
    opacity: 0.8,
  },
  helloBubble: {
    position: 'absolute',
    left: 18,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    shadowColor: '#1B1530',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sparkle: {
    position: 'absolute',
  },
  featureRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 24,
  },
  miniFeature: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  stepTwoHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  listCard: {
    borderRadius: radius.xl,
    paddingHorizontal: 16,
    paddingVertical: 4,
    backgroundColor: 'transparent',
  },
  featureRowItem: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 15,
  },
  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
  },
  primaryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: radius.xl,
    marginTop: 26,
  },
  secondaryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    marginTop: 12,
  },
  optionIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    paddingRight: 16,
    borderRadius: 20,
    marginTop: 18,
  },
});
