import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, shadows } from '../theme';
import { formatMediumDate, greetingForHour, relativeDayLabel, toDateKey, todayKey, tomorrowKey } from '../lib/date';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { ClothingCard } from '../components/ClothingCard';
import { DrobeyMascot } from '../components/DrobeyMascot';
import { EmptyState } from '../components/EmptyState';
import { OutfitCard } from '../components/OutfitCard';
import { OutfitCollage } from '../components/OutfitCollage';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionHeader } from '../components/SectionHeader';
import { SettingsSheet } from '../components/SettingsSheet';

const GREETING_LINES = [
  'Ready to put together something amazing today?',
  'Let’s make getting dressed the easy part.',
  'A good outfit starts with what you already own.',
  'Your closet is full of possibilities.',
];

export function HomeScreen() {
  const navigation = useNavigation();
  const { colors, dark, mode } = useTheme();
  const profile = useAppStore((s) => s.profile);
  const items = useAppStore((s) => s.items);
  const outfits = useAppStore((s) => s.outfits);
  const plans = useAppStore((s) => s.plans);
  const setThemePreference = useAppStore((s) => s.setThemePreference);
  const openInstallGuide = useAppStore((s) => s.openInstallGuide);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const tomorrow = tomorrowKey();
  const tomorrowPlan = plans.find((p) => p.date === tomorrow);
  const tomorrowOutfit = tomorrowPlan ? outfits.find((o) => o.id === tomorrowPlan.outfitId) : undefined;
  const tomorrowItems = tomorrowOutfit ? items.filter((i) => tomorrowOutfit.itemIds.includes(i.id)) : [];

  const recentItems = useMemo(
    () => [...items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 6),
    [items],
  );
  const recentOutfits = useMemo(
    () => [...outfits].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 6),
    [outfits],
  );

  const dailyMessage = useMemo(() => {
    if (items.length === 0) {
      return 'Your closet is waiting. Add your first piece and I’ll start styling.';
    }
    if (outfits.length === 0) {
      return `You’ve got ${items.length} ${items.length === 1 ? 'piece' : 'pieces'}. Let’s turn them into your first outfit!`;
    }
    if (tomorrowOutfit) {
      return `Tomorrow is sorted — “${tomorrowOutfit.name}.” Want to peek at the rest of your week?`;
    }
    const unworn = items.filter((i) => i.wearCount === 0);
    if (unworn.length > 0) {
      return `You haven’t worn your ${unworn[0].name} yet. Want to bring it out today?`;
    }
    return 'Fresh eyes on your closet: try remixing a favorite with something you rarely wear.';
  }, [items, outfits, tomorrowOutfit]);

  const firstName = profile.name.trim().split(' ')[0];
  const greeting = `${greetingForHour()}${firstName ? `, ${firstName}` : ''}`;
  const dateLine = formatMediumDate(todayKey());
  const initial = (profile.name.trim().charAt(0) || 'D').toUpperCase();
  const upcomingPlans = plans.filter((p) => p.date >= todayKey()).length;

  const openSettings = () => setSettingsOpen(true);

  return (
    <Screen>
      <ScreenHeader
        eyebrow={dateLine.toUpperCase()}
        title={greeting}
        subtitle="Let’s make today look good."
        right={
          <>
            <Pressable
              testID="home-theme-toggle"
              accessibilityRole="button"
              accessibilityLabel={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onPress={() => setThemePreference(mode === 'dark' ? 'light' : 'dark')}
              style={({ pressed }) => [
                styles.iconButton,
                { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Ionicons name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'} size={19} color={colors.text} />
            </Pressable>
            <Pressable
              testID="home-settings"
              accessibilityRole="button"
              accessibilityLabel="Open settings"
              onPress={openSettings}
              style={({ pressed }) => [
                styles.avatar,
                { backgroundColor: colors.accent, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <AppText variant="subtitle" color={colors.onAccent} style={{ fontFamily: 'DMSans_700Bold' }}>
                {initial}
              </AppText>
            </Pressable>
          </>
        }
      />

      <ScreenScroll hasNav contentStyle={{ paddingTop: 6 }}>
        {/* Drobey hero */}
        <LinearGradient
          colors={dark ? ['#2B2339', '#1B1724'] : ['#F3EEFC', '#E6DCF9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { borderColor: dark ? '#3B3150' : '#E1D6F7' }]}
        >
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.drobeyLabel}>
                <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
                <AppText variant="eyebrow" color={colors.accentDeep}>
                  DROBEY’S NOTE
                </AppText>
              </View>
              <AppText variant="h2" style={{ marginTop: 8 }}>
                Hey{firstName ? `, ${firstName}` : ''}!
              </AppText>
              <AppText variant="body" color={dark ? '#D5CCE8' : '#4B4163'} style={{ marginTop: 5 }}>
                {dailyMessage}
              </AppText>
            </View>
            <DrobeyMascot size={106} />
          </View>

          <View style={{ gap: 9, marginTop: 18 }}>
            <Button
              testID="home-open-closet"
              label="Open My Closet"
              icon="shirt-outline"
              size="lg"
              onPress={() => navigation.navigateTab('closet')}
            />
            <Button
              testID="home-generate"
              label="Generate an Outfit"
              icon="sparkles-outline"
              variant="accent"
              size="lg"
              onPress={() => navigation.navigateTab('outfits', { outfitsMode: 'generate' })}
            />
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard value={items.length} label="Pieces" icon="shirt-outline" onPress={() => navigation.navigateTab('closet')} />
          <StatCard value={outfits.length} label="Outfits" icon="albums-outline" onPress={() => navigation.navigateTab('outfits', { outfitsMode: 'saved' })} />
          <StatCard value={upcomingPlans} label="Planned" icon="calendar-outline" onPress={() => navigation.navigateTab('calendar')} />
        </View>

        {/* Install app shortcut */}
        <Pressable
          testID="home-install"
          accessibilityRole="button"
          accessibilityLabel="Add Drobe to your home screen"
          onPress={() => openInstallGuide(false)}
          style={({ pressed }) => [
            styles.installCard,
            { backgroundColor: colors.accentSoft, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <View style={[styles.installIcon, { backgroundColor: colors.accent }]}>
            <Ionicons name="download-outline" size={18} color={colors.onAccent} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="smallMedium">Add Drobe to your home screen</AppText>
            <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
              Use Drobe like an app. See the steps for your device.
            </AppText>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>

        {/* Plan tomorrow */}
        <View style={[styles.planCard, { backgroundColor: colors.surface, borderColor: colors.border }, !dark ? shadows.card : null]}>
          {tomorrowOutfit ? (
            <>
              <Pressable
                style={styles.planPlanned}
                onPress={() => navigation.navigateTab('calendar', { calendarKey: tomorrow })}
                accessibilityRole="button"
                accessibilityLabel={`Tomorrow's plan: ${tomorrowOutfit.name}`}
              >
                <View style={styles.planThumb}>
                  <OutfitCollage items={tomorrowItems} radius={14} aspectRatio={1} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="eyebrow" color={colors.success}>
                    TOMORROW · SORTED
                  </AppText>
                  <AppText variant="title" numberOfLines={1} style={{ marginTop: 4 }}>
                    {tomorrowOutfit.name}
                  </AppText>
                  <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                    {tomorrowItems.length} {tomorrowItems.length === 1 ? 'piece' : 'pieces'} ready to go
                  </AppText>
                </View>
                <View style={[styles.arrowCircle, { backgroundColor: colors.secondaryBg }]}>
                  <Ionicons name="chevron-forward" size={18} color={colors.text} />
                </View>
              </Pressable>
            </>
          ) : (
            <View style={styles.planEmpty}>
              <DrobeyMascot size={66} tile tileColor={colors.accentSoft} />
              <View style={{ flex: 1 }}>
                <AppText variant="subtitle">Tomorrow&apos;s coming up!</AppText>
                <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                  Have you picked your outfit yet?
                </AppText>
              </View>
              <Button
                label="Plan"
                size="sm"
                variant="secondary"
                fullWidth={false}
                iconRight="arrow-forward"
                onPress={() => navigation.navigateTab('calendar', { calendarKey: tomorrow })}
                testID="home-plan-tomorrow"
              />
            </View>
          )}
        </View>

        {/* Recently added */}
        <View style={{ marginTop: 26 }}>
          <SectionHeader
            title="Recently added"
            actionLabel={recentItems.length ? 'View closet' : undefined}
            onAction={recentItems.length ? () => navigation.navigateTab('closet') : undefined}
          />
          {recentItems.length === 0 ? (
            <View style={[styles.emptyStrip, { backgroundColor: colors.secondaryBg }]}>
              <EmptyState
                compact
                icon="shirt-outline"
                title="Your closet is empty"
                message="Add a piece with your camera or gallery, and it will show up here."
                actionLabel="Add clothing"
                actionIcon="add"
                onAction={() => navigation.push({ name: 'add-item' })}
              />
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingRight: 4, paddingBottom: 6, paddingTop: 2 }}
            >
              {recentItems.map((item) => (
                <ClothingCard
                  key={item.id}
                  item={item}
                  onPress={() => navigation.push({ name: 'item-detail', itemId: item.id })}
                  style={styles.horizontalCard}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Recently saved outfits */}
        <View style={{ marginTop: 22 }}>
          <SectionHeader
            title="Recently saved outfits"
            actionLabel={recentOutfits.length ? 'View all' : undefined}
            onAction={recentOutfits.length ? () => navigation.navigateTab('outfits', { outfitsMode: 'saved' }) : undefined}
          />
          {recentOutfits.length === 0 ? (
            <View style={[styles.emptyStrip, { backgroundColor: colors.secondaryBg }]}>
              <EmptyState
                compact
                icon="albums-outline"
                title="No outfits yet"
                message="Build one yourself or let Drobey pick from your pieces."
                actionLabel="Generate an outfit"
                actionIcon="sparkles-outline"
                onAction={() => navigation.navigateTab('outfits', { outfitsMode: 'generate' })}
                secondaryLabel="Build one manually"
                onSecondary={() => navigation.push({ name: 'outfit-builder' })}
              />
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingRight: 4, paddingBottom: 6, paddingTop: 2 }}
            >
              {recentOutfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  items={items.filter((i) => outfit.itemIds.includes(i.id))}
                  onPress={() => navigation.openOutfit(outfit.id)}
                  style={styles.outfitHorizontal}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Daily tip */}
        <View style={[styles.tip, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
          <View style={[styles.tipIcon, { backgroundColor: colors.accent }]}>
            <Ionicons name="bulb-outline" size={18} color={colors.onAccent} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText variant="smallMedium">Drobey&apos;s daily tip</AppText>
            <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
              {items.length < 4
                ? 'Add a few basic tops, bottoms and shoes first. The more Drobey knows, the better your outfits get.'
                : 'Before buying something new, try building it from what you own. Start with your most-worn bottom and add one unexpected layer.'}
            </AppText>
          </View>
        </View>
      </ScreenScroll>

      <SettingsSheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Screen>
  );
}

function StatCard({
  value,
  label,
  icon,
  onPress,
}: {
  value: number;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${value} ${label}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.statCard,
        { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <Ionicons name={icon} size={16} color={colors.accentDeep} />
      <AppText variant="h2" style={{ fontSize: 22, lineHeight: 27 }}>
        {value}
      </AppText>
      <AppText variant="caption" color={colors.textSecondary}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: 30,
    borderWidth: 1,
    padding: 20,
    overflow: 'hidden',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  drobeyLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  statCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    gap: 2,
  },
  planCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 14,
    marginTop: 20,
  },
  planPlanned: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  planThumb: {
    width: 78,
    height: 78,
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emptyStrip: {
    borderRadius: radius.xl,
    paddingVertical: 4,
  },
  horizontalCard: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 144,
  },
  outfitHorizontal: {
    width: 228,
  },
  installCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 14,
    marginTop: 14,
  },
  installIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 14,
    marginTop: 24,
  },
  tipIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
