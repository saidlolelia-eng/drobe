import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, shadows } from '../theme';
import { SLOT_LABEL, slotForCategory } from '../lib/constants';
import { formatMediumDate, relativeDayLabel, toDateKey } from '../lib/date';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { GarmentImage } from '../components/GarmentImage';
import { OutfitCollage } from '../components/OutfitCollage';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';

export function OutfitDetailScreen({ outfitId }: { outfitId: string }) {
  const navigation = useNavigation();
  const { colors, dark } = useTheme();
  const outfit = useAppStore((s) => s.outfits.find((o) => o.id === outfitId));
  const items = useAppStore((s) => s.items);
  const plans = useAppStore((s) => s.plans);
  const toggleOutfitFavorite = useAppStore((s) => s.toggleOutfitFavorite);
  const deleteOutfit = useAppStore((s) => s.deleteOutfit);
  const recordOutfitHistory = useAppStore((s) => s.recordOutfitHistory);
  const showToast = useAppStore((s) => s.showToast);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!outfit) {
    return (
      <Screen>
        <ScreenHeader title="Outfit details" onBack={() => navigation.back()} />
        <EmptyState
          icon="alert-circle-outline"
          title="This outfit is no longer here"
          message="It may have been deleted. Head back to your outfits to see what is still saved."
          actionLabel="Back to outfits"
          onAction={() => navigation.navigateTab('outfits')}
        />
      </Screen>
    );
  }

  const outfitItems = outfit.itemIds
    .map((id) => items.find((i) => i.id === id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));
  const plannedDates = plans
    .filter((p) => p.outfitId === outfit.id)
    .map((p) => p.date)
    .sort();
  const added = formatMediumDate(toDateKey(new Date(outfit.createdAt)));
  const sourceLabel = outfit.source === 'drobey' ? 'Styled by Drobey AI' : 'Built by me';

  const handleDelete = () => {
    setConfirmDelete(false);
    deleteOutfit(outfit.id);
    showToast('Outfit deleted.', 'default');
    navigation.back();
  };

  return (
    <Screen>
      <ScreenHeader
        title="Outfit details"
        onBack={() => navigation.back()}
        right={
          <Pressable
            testID="outfit-detail-favorite"
            accessibilityRole="button"
            accessibilityLabel={outfit.favorite ? 'Remove from favorites' : 'Add to favorites'}
            onPress={() => toggleOutfitFavorite(outfit.id)}
            style={({ pressed }) => [
              styles.headerHeart,
              { backgroundColor: colors.secondaryBg, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons
              name={outfit.favorite ? 'heart' : 'heart-outline'}
              size={20}
              color={outfit.favorite ? '#D6546A' : colors.text}
            />
          </Pressable>
        }
      />
      <ScreenScroll contentStyle={{ paddingTop: 8 }}>
        <View
          style={[
            styles.collageCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            !dark ? shadows.card : null,
          ]}
        >
          <OutfitCollage items={outfitItems} radius={22} aspectRatio={1.1} />
          <View
            style={[
              styles.sourceBadge,
              { backgroundColor: outfit.source === 'drobey' ? colors.accent : 'rgba(255,255,255,0.94)' },
            ]}
          >
            {outfit.source === 'drobey' ? (
              <Ionicons name="sparkles" size={11} color={colors.onAccent} />
            ) : null}
            <AppText
              variant="caption"
              color={outfit.source === 'drobey' ? colors.onAccent : '#3A3340'}
              style={{ fontSize: 11 }}
            >
              {outfit.source === 'drobey' ? 'Drobey' : 'My outfit'}
            </AppText>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          <AppText variant="eyebrow" color={colors.accentDeep}>
            {sourceLabel.toUpperCase()}
            {outfit.occasion ? ` · ${outfit.occasion.toUpperCase()}` : ''}
          </AppText>
          <AppText variant="h1" style={{ marginTop: 6 }}>
            {outfit.name}
          </AppText>
          {outfit.description ? (
            <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 8 }}>
              {outfit.description}
            </AppText>
          ) : null}
        </View>

        {plannedDates.length > 0 ? (
          <View style={{ marginTop: 16 }}>
            <AppText variant="label" color={colors.textSecondary} style={{ marginBottom: 8 }}>
              PLANNED FOR
            </AppText>
            <View style={styles.chipWrap}>
              {plannedDates.map((date) => (
                <Pressable
                  key={date}
                  accessibilityRole="button"
                  onPress={() => navigation.navigateTab('calendar', { calendarKey: date })}
                  style={({ pressed }) => [
                    styles.dateChip,
                    { backgroundColor: colors.accentSoft, opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <Ionicons name="calendar-outline" size={14} color={colors.accentDeep} />
                  <AppText variant="smallMedium" color={colors.accentDeep}>
                    {relativeDayLabel(date)} · {formatMediumDate(date)}
                  </AppText>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.sectionHead}>
          <AppText variant="title">{outfitItems.length === 1 ? 'Piece in this look' : 'Pieces in this look'}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            Added {added}
          </AppText>
        </View>

        {outfitItems.length === 0 ? (
          <View style={[styles.emptyPieces, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <AppText variant="small" color={colors.textSecondary}>
              The pieces from this outfit are no longer in your closet.
            </AppText>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {outfitItems.map((item) => (
              <Pressable
                key={item.id}
                testID={`outfit-piece-${item.id}`}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.name}`}
                onPress={() => navigation.push({ name: 'item-detail', itemId: item.id })}
                style={({ pressed }) => [
                  styles.pieceRow,
                  { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <GarmentImage uri={item.imageUri} style={styles.pieceThumb} accessibilityLabel={item.name} />
                <View style={{ flex: 1 }}>
                  <AppText variant="smallMedium" numberOfLines={1}>
                    {item.name}
                  </AppText>
                  <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
                    {SLOT_LABEL[slotForCategory(item.category)]} · {item.color} · {item.category}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
              </Pressable>
            ))}
          </View>
        )}

        <View style={{ gap: 10, marginTop: 22 }}>
          <Button
            testID="edit-outfit"
            label="Edit outfit"
            icon="create-outline"
            onPress={() => navigation.push({ name: 'outfit-builder', outfitId: outfit.id })}
          />
          <Button
            label="Plan this outfit"
            icon="calendar-outline"
            variant="secondary"
            onPress={() => navigation.navigateTab('calendar', { calendarKey: new Date().toISOString().slice(0, 10) })}
          />
          <Button
            label="Mark worn today"
            icon="checkmark-circle-outline"
            variant="secondary"
            onPress={() => {
              recordOutfitHistory(outfit.id);
              showToast('Marked as worn today.', 'success');
            }}
          />
        </View>

        <Pressable
          testID="delete-outfit"
          accessibilityRole="button"
          onPress={() => setConfirmDelete(true)}
          style={({ pressed }) => [styles.deleteLink, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Ionicons name="trash-outline" size={16} color={colors.danger} />
          <AppText variant="smallMedium" color={colors.danger}>
            Delete this outfit
          </AppText>
        </Pressable>
      </ScreenScroll>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this outfit?"
        message={
          plannedDates.length > 0
            ? `“${outfit.name}” will be removed from your outfits and from ${plannedDates.length} planned ${plannedDates.length === 1 ? 'day' : 'days'}. This can't be undone.`
            : `“${outfit.name}” will be removed from your outfits. Your closet pieces stay. This can't be undone.`
        }
        confirmLabel="Delete outfit"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerHeart: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collageCard: {
    borderRadius: 30,
    borderWidth: 1,
    padding: 8,
    position: 'relative',
  },
  sourceBadge: {
    position: 'absolute',
    left: 18,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 24,
    marginBottom: 12,
  },
  emptyPieces: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14,
  },
  pieceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 8,
  },
  pieceThumb: {
    width: 52,
    height: 52,
    borderRadius: 12,
  },
  deleteLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 18,
  },
});
