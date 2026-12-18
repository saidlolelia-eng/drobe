import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, shadows } from '../theme';
import type { Outfit, Plan } from '../types';
import {
  WEEKDAY_INITIALS,
  buildMonthGrid,
  formatLongDate,
  formatMediumDate,
  fromDateKey,
  monthLabel,
  relativeDayLabel,
  todayKey,
  tomorrowKey,
} from '../lib/date';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DrobeyMascot } from '../components/DrobeyMascot';
import { GarmentImage } from '../components/GarmentImage';
import { InputField } from '../components/InputField';
import { OutfitCollage } from '../components/OutfitCollage';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { SectionHeader } from '../components/SectionHeader';
import { Sheet } from '../components/Sheet';

export function CalendarScreen() {
  const navigation = useNavigation();
  const { colors, dark } = useTheme();
  const { calendarKey, setCalendarKey } = navigation;

  const items = useAppStore((s) => s.items);
  const outfits = useAppStore((s) => s.outfits);
  const plans = useAppStore((s) => s.plans);
  const assignPlan = useAppStore((s) => s.assignPlan);
  const removePlan = useAppStore((s) => s.removePlan);
  const showToast = useAppStore((s) => s.showToast);

  const today = todayKey();
  const tomorrow = tomorrowKey();

  const initial = fromDateKey(calendarKey);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  useEffect(() => {
    const d = fromDateKey(calendarKey);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [calendarKey]);

  const [assignTarget, setAssignTarget] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [removeConfirm, setRemoveConfirm] = useState(false);

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);
  const plannedByDate = useMemo(() => new Map(plans.map((p) => [p.date, p])), [plans]);
  const outfitById = useMemo(() => new Map(outfits.map((o) => [o.id, o])), [outfits]);

  const selectedPlan = plannedByDate.get(calendarKey);
  const selectedOutfit = selectedPlan ? outfitById.get(selectedPlan.outfitId) : undefined;
  const selectedItems = selectedOutfit ? items.filter((i) => selectedOutfit.itemIds.includes(i.id)) : [];

  const tomorrowPlan = plannedByDate.get(tomorrow);
  const tomorrowOutfit = tomorrowPlan ? outfitById.get(tomorrowPlan.outfitId) : undefined;
  const tomorrowItems = tomorrowOutfit ? items.filter((i) => tomorrowOutfit.itemIds.includes(i.id)) : [];

  const upcoming = useMemo(
    () =>
      plans
        .filter((p) => p.date >= today)
        .sort((a, b) => (a.date < b.date ? -1 : 1))
        .slice(0, 8),
    [plans, today],
  );

  const monthTotal = plans.filter((p) => {
    const d = fromDateKey(p.date);
    return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
  }).length;

  const goMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1, 12);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const goToday = () => {
    setCalendarKey(today);
  };

  const pickDay = (key: string) => {
    setCalendarKey(key);
    const d = fromDateKey(key);
    if (d.getFullYear() !== viewYear || d.getMonth() !== viewMonth) {
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    }
  };

  const openAssign = (date: string) => {
    const existing = plannedByDate.get(date);
    setNote(existing?.note ?? '');
    setAssignTarget(date);
  };

  const confirmAssign = (outfitId: string) => {
    if (!assignTarget) return;
    assignPlan(assignTarget, outfitId, note);
    const label = formatMediumDate(assignTarget);
    setAssignTarget(null);
    showToast(`Outfit planned for ${label}.`, 'success');
  };

  const confirmRemove = () => {
    removePlan(calendarKey);
    setRemoveConfirm(false);
    showToast('Plan removed.', 'default');
  };

  const assignExistingPlan = assignTarget ? plannedByDate.get(assignTarget) : undefined;

  return (
    <Screen>
      <ScreenHeader
        eyebrow="PLAN YOUR WEEK"
        title="Outfit Calendar"
        subtitle={
          plans.length
            ? `${plans.length} ${plans.length === 1 ? 'day' : 'days'} planned · ${monthTotal} this month`
            : 'Pick a day and give it an outfit.'
        }
      />

      <ScreenScroll hasNav contentStyle={{ paddingTop: 8 }}>
        {/* Month calendar */}
        <View
          style={[
            styles.calendarCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            !dark ? shadows.card : null,
          ]}
        >
          <View style={styles.monthRow}>
            <Pressable
              testID="calendar-prev"
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              onPress={() => goMonth(-1)}
              style={({ pressed }) => [
                styles.monthArrow,
                { backgroundColor: colors.secondaryBg, opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <Ionicons name="chevron-back" size={19} color={colors.text} />
            </Pressable>
            <AppText variant="title" style={{ flex: 1, textAlign: 'center' }}>
              {monthLabel(viewYear, viewMonth)}
            </AppText>
            <Pressable
              testID="calendar-next"
              accessibilityRole="button"
              accessibilityLabel="Next month"
              onPress={() => goMonth(1)}
              style={({ pressed }) => [
                styles.monthArrow,
                { backgroundColor: colors.secondaryBg, opacity: pressed ? 0.65 : 1 },
              ]}
            >
              <Ionicons name="chevron-forward" size={19} color={colors.text} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEKDAY_INITIALS.map((d, index) => (
              <AppText key={`${d}-${index}`} variant="caption" color={colors.textMuted} style={styles.weekday}>
                {d}
              </AppText>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((cell) => {
              const selected = cell.key === calendarKey;
              const planned = plannedByDate.has(cell.key);
              return (
                <Pressable
                  key={cell.key}
                  testID={`calendar-day-${cell.key}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatLongDate(cell.key)}${planned ? ', outfit planned' : ''}`}
                  accessibilityState={{ selected }}
                  onPress={() => pickDay(cell.key)}
                  style={styles.dayCell}
                >
                  <View
                    style={[
                      styles.dayCircle,
                      selected
                        ? { backgroundColor: colors.primary }
                        : cell.isToday
                          ? { borderWidth: 1.5, borderColor: colors.accentDeep, backgroundColor: colors.accentSoft }
                          : null,
                    ]}
                  >
                    <AppText
                      variant="smallMedium"
                      color={
                        selected
                          ? colors.onPrimary
                          : !cell.inMonth
                            ? colors.textMuted
                            : colors.text
                      }
                      style={{ fontSize: 14, opacity: cell.inMonth ? 1 : 0.55 }}
                    >
                      {cell.day}
                    </AppText>
                  </View>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: planned
                          ? selected
                            ? colors.accentDeep
                            : colors.accentDeep
                          : 'transparent',
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>

          <Pressable
            testID="calendar-today"
            accessibilityRole="button"
            onPress={goToday}
            style={({ pressed }) => [
              styles.todayButton,
              { backgroundColor: colors.accentSoft, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name="today-outline" size={15} color={colors.accentDeep} />
            <AppText variant="smallMedium" color={colors.accentDeep}>
              Jump to today
            </AppText>
          </Pressable>
        </View>

        {/* Tomorrow prompt */}
        {tomorrowOutfit ? (
          <View style={[styles.tomorrowCard, { backgroundColor: colors.successSoft }]}>
            <DrobeyMascot size={58} tile tileColor={colors.elevated} />
            <View style={{ flex: 1 }}>
              <AppText variant="eyebrow" color={colors.success}>
                TOMORROW IS SORTED
              </AppText>
              <AppText variant="subtitle" style={{ marginTop: 3 }}>
                {tomorrowOutfit.name}
              </AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                {tomorrowItems.length} {tomorrowItems.length === 1 ? 'piece' : 'pieces'} ready for {formatMediumDate(tomorrow)}.
              </AppText>
              <View style={styles.cardActions}>
                <Button
                  label="View look"
                  size="sm"
                  variant="secondary"
                  fullWidth={false}
                  onPress={() => navigation.openOutfit(tomorrowOutfit.id)}
                />
                <Button
                  label="Change"
                  size="sm"
                  variant="ghost"
                  fullWidth={false}
                  onPress={() => openAssign(tomorrow)}
                />
              </View>
            </View>
          </View>
        ) : (
          <View style={[styles.tomorrowCard, { backgroundColor: colors.accentSoft }]}>
            <DrobeyMascot size={58} tile tileColor={colors.elevated} />
            <View style={{ flex: 1 }}>
              <AppText variant="eyebrow" color={colors.accentDeep}>
                A LITTLE NUDGE
              </AppText>
              <AppText variant="subtitle" style={{ marginTop: 3 }}>
                Tomorrow&apos;s coming up! Have you picked your outfit yet?
              </AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 3 }}>
                {outfits.length > 0
                  ? 'Choose a saved look now and your morning will be easier.'
                  : 'Save or generate an outfit first, then plan it for tomorrow.'}
              </AppText>
              <View style={styles.cardActions}>
                {outfits.length > 0 ? (
                  <Button
                    testID="plan-tomorrow"
                    label="Plan tomorrow"
                    size="sm"
                    icon="calendar-outline"
                    fullWidth={false}
                    onPress={() => openAssign(tomorrow)}
                  />
                ) : (
                  <Button
                    label="Create an outfit"
                    size="sm"
                    icon="sparkles-outline"
                    fullWidth={false}
                    onPress={() => navigation.navigateTab('outfits', { outfitsMode: 'generate' })}
                  />
                )}
                {outfits.length > 0 ? (
                  <Button
                    label="Let Drobey pick"
                    size="sm"
                    variant="ghost"
                    fullWidth={false}
                    onPress={() => navigation.navigateTab('outfits', { outfitsMode: 'generate' })}
                  />
                ) : null}
              </View>
            </View>
          </View>
        )}

        {/* Selected day */}
        <SectionHeader
          title={relativeDayLabel(calendarKey)}
          style={{ marginTop: 24 }}
        />
        <AppText variant="small" color={colors.textSecondary} style={{ marginTop: -8, marginBottom: 12 }}>
          {formatLongDate(calendarKey)}
        </AppText>

        {selectedOutfit ? (
          <View
            style={[
              styles.planCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
              !dark ? shadows.card : null,
            ]}
          >
            <OutfitCollage items={selectedItems} radius={18} aspectRatio={1.5} />
            <View style={styles.planInfo}>
              <View style={{ flex: 1 }}>
                <AppText variant="subtitle" numberOfLines={1}>
                  {selectedOutfit.name}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                  {selectedOutfit.source === 'drobey' ? 'Styled by Drobey AI' : 'My outfit'} ·{' '}
                  {selectedItems.length} {selectedItems.length === 1 ? 'piece' : 'pieces'}
                  {selectedOutfit.occasion ? ` · ${selectedOutfit.occasion}` : ''}
                </AppText>
                {selectedPlan?.note ? (
                  <View style={[styles.noteBox, { backgroundColor: colors.secondaryBg }]}>
                    <Ionicons name="document-text-outline" size={13} color={colors.textMuted} />
                    <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
                      {selectedPlan.note}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </View>
            <View style={styles.planActions}>
              <Button
                testID="plan-view"
                label="View"
                icon="eye-outline"
                size="sm"
                variant="secondary"
                onPress={() => navigation.openOutfit(selectedOutfit.id)}
                style={{ flex: 1 }}
              />
              <Button
                testID="plan-change"
                label="Change"
                icon="swap-horizontal-outline"
                size="sm"
                variant="secondary"
                onPress={() => openAssign(calendarKey)}
                style={{ flex: 1 }}
              />
              <Button
                testID="plan-remove"
                label="Remove"
                icon="trash-outline"
                size="sm"
                variant="outline"
                labelColor={colors.danger}
                onPress={() => setRemoveConfirm(true)}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <View style={[styles.noPlanCard, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <View style={[styles.noPlanIcon, { backgroundColor: colors.elevated }]}>
              <Ionicons name="calendar-outline" size={22} color={colors.accentDeep} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">Nothing planned for this day</AppText>
              <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 2 }}>
                Pick a saved outfit and it will wait for you here.
              </AppText>
            </View>
            <Button
              testID="plan-this-day"
              label="Plan"
              icon="add"
              size="sm"
              fullWidth={false}
              onPress={() => openAssign(calendarKey)}
            />
          </View>
        )}

        {/* Upcoming */}
        <SectionHeader title="Upcoming plans" style={{ marginTop: 26 }} />
        {upcoming.length === 0 ? (
          <View style={[styles.emptyUpcoming, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <Ionicons name="sparkles-outline" size={18} color={colors.textMuted} />
            <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
              No upcoming plans yet. Plan tomorrow or any day ahead to see it here.
            </AppText>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {upcoming.map((plan) => (
              <UpcomingRow
                key={plan.id}
                plan={plan}
                outfit={outfitById.get(plan.outfitId)}
                active={plan.date === calendarKey}
                onPress={() => pickDay(plan.date)}
              />
            ))}
          </View>
        )}
      </ScreenScroll>

      {/* Assign sheet */}
      <Sheet
        visible={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title={assignExistingPlan ? 'Change the outfit' : 'Plan an outfit'}
        subtitle={assignTarget ? formatLongDate(assignTarget) : undefined}
        testID="assign-sheet"
      >
        {outfits.length === 0 ? (
          <View style={{ gap: 12 }}>
            <View style={[styles.sheetEmpty, { backgroundColor: colors.accentSoft }]}>
              <DrobeyMascot size={72} />
              <AppText variant="subtitle" align="center" style={{ marginTop: 8 }}>
                You have no saved outfits yet
              </AppText>
              <AppText variant="small" color={colors.textSecondary} align="center" style={{ marginTop: 4 }}>
                Generate one from your closet in seconds, or build it yourself.
              </AppText>
            </View>
            <Button
              label="Generate with Drobey"
              icon="sparkles-outline"
              onPress={() => {
                setAssignTarget(null);
                navigation.navigateTab('outfits', { outfitsMode: 'generate' });
              }}
            />
            <Button
              label="Build one manually"
              icon="add"
              variant="secondary"
              onPress={() => {
                setAssignTarget(null);
                navigation.push({ name: 'outfit-builder' });
              }}
            />
          </View>
        ) : (
          <>
            <InputField
              label="NOTE (OPTIONAL)"
              value={note}
              onChangeText={setNote}
              placeholder="e.g. Dinner with Maya at 7"
              maxLength={120}
              testID="plan-note"
            />
            <View style={{ gap: 8 }}>
              {outfits.map((outfit) => {
                const firstItem = items.find((i) => i.id === outfit.itemIds[0]);
                const isCurrent = assignExistingPlan?.outfitId === outfit.id;
                return (
                  <Pressable
                    key={outfit.id}
                    testID={`assign-outfit-${outfit.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Plan ${outfit.name}${isCurrent ? ', current plan' : ''}`}
                    onPress={() => confirmAssign(outfit.id)}
                    style={({ pressed }) => [
                      styles.assignRow,
                      {
                        backgroundColor: isCurrent ? colors.accentSoft : colors.secondaryBg,
                        borderColor: isCurrent ? colors.accent : colors.border,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    {firstItem ? (
                      <GarmentImage uri={firstItem.imageUri} style={styles.assignThumb} accessibilityLabel={firstItem.name} />
                    ) : (
                      <View style={[styles.assignThumb, { backgroundColor: colors.elevated }]} />
                    )}
                    <View style={{ flex: 1 }}>
                      <AppText variant="smallMedium" numberOfLines={1}>
                        {outfit.name}
                      </AppText>
                      <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                        {outfit.itemIds.length} {outfit.itemIds.length === 1 ? 'piece' : 'pieces'}
                        {outfit.occasion ? ` · ${outfit.occasion}` : ''}
                        {outfit.source === 'drobey' ? ' · Drobey' : ''}
                      </AppText>
                    </View>
                    <View
                      style={[
                        styles.assignPick,
                        { backgroundColor: isCurrent ? colors.accent : colors.elevated },
                      ]}
                    >
                      <Ionicons
                        name={isCurrent ? 'checkmark' : 'add'}
                        size={16}
                        color={isCurrent ? colors.onAccent : colors.accentDeep}
                      />
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <Button
              label="Generate a new outfit"
              icon="sparkles-outline"
              variant="ghost"
              size="sm"
              onPress={() => {
                setAssignTarget(null);
                navigation.navigateTab('outfits', { outfitsMode: 'generate' });
              }}
            />
          </>
        )}
      </Sheet>

      <ConfirmDialog
        visible={removeConfirm}
        title="Remove this plan?"
        message={`“${selectedOutfit?.name ?? 'This outfit'}” will be taken off ${relativeDayLabel(calendarKey) === formatLongDate(calendarKey) ? formatLongDate(calendarKey) : `${relativeDayLabel(calendarKey).toLowerCase()}, ${formatLongDate(calendarKey)}`}. The outfit stays in your collection.`}
        confirmLabel="Remove plan"
        onConfirm={confirmRemove}
        onCancel={() => setRemoveConfirm(false)}
      />
    </Screen>
  );
}

function UpcomingRow({
  plan,
  outfit,
  active,
  onPress,
}: {
  plan: Plan;
  outfit: Outfit | undefined;
  active: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={`upcoming-${plan.date}`}
      accessibilityRole="button"
      accessibilityLabel={`Open ${formatLongDate(plan.date)}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.upcomingRow,
        {
          backgroundColor: active ? colors.accentSoft : colors.secondaryBg,
          borderColor: active ? colors.accent : colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={[styles.upcomingDate, { backgroundColor: colors.elevated }]}>
        <AppText variant="caption" color={colors.accentDeep} style={{ fontSize: 11 }}>
          {relativeDayLabel(plan.date).slice(0, 3).toUpperCase()}
        </AppText>
        <AppText variant="title" style={{ fontSize: 16 }}>
          {fromDateKey(plan.date).getDate()}
        </AppText>
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="smallMedium" numberOfLines={1}>
          {outfit?.name ?? 'Saved outfit'}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
          {formatMediumDate(plan.date)}
          {plan.note ? ` · ${plan.note}` : ''}
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  calendarCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 14,
    paddingBottom: 12,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  monthArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekday: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 11,
    fontFamily: 'DMSans_600SemiBold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginTop: 6,
  },
  tomorrowCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: radius.xl,
    padding: 14,
    marginTop: 16,
  },
  cardActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  planCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 8,
  },
  planInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 4,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    borderRadius: 12,
    padding: 8,
    marginTop: 8,
  },
  planActions: {
    flexDirection: 'row',
    gap: 8,
    padding: 6,
    paddingTop: 10,
  },
  noPlanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: 14,
  },
  noPlanIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyUpcoming: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 14,
  },
  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 18,
    borderWidth: 1,
    padding: 6,
    paddingRight: 12,
  },
  upcomingDate: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetEmpty: {
    alignItems: 'center',
    borderRadius: 20,
    padding: 18,
  },
  assignRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 18,
    borderWidth: 1,
    padding: 8,
    paddingRight: 10,
  },
  assignThumb: {
    width: 52,
    height: 52,
    borderRadius: 13,
  },
  assignPick: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
