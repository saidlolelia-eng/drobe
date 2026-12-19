import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, shadows } from '../theme';
import { CATEGORY_META } from '../lib/constants';
import { formatMediumDate, toDateKey } from '../lib/date';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { GarmentImage } from '../components/GarmentImage';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { Sheet } from '../components/Sheet';

export function ItemDetailScreen({ itemId }: { itemId: string }) {
  const navigation = useNavigation();
  const { colors, dark } = useTheme();
  const item = useAppStore((s) => s.items.find((i) => i.id === itemId));
  const outfits = useAppStore((s) => s.outfits);
  const toggleItemFavorite = useAppStore((s) => s.toggleItemFavorite);
  const updateItem = useAppStore((s) => s.updateItem);
  const logItemWear = useAppStore((s) => s.logItemWear);
  const deleteItem = useAppStore((s) => s.deleteItem);
  const showToast = useAppStore((s) => s.showToast);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);

  if (!item) {
    return (
      <Screen>
        <ScreenHeader title="Piece details" onBack={() => navigation.back()} />
        <EmptyState
          icon="alert-circle-outline"
          title="This piece is no longer in your closet"
          message="It may have been deleted. Head back to your closet to see what is still there."
          actionLabel="Back to closet"
          onAction={() => navigation.navigateTab('closet')}
        />
      </Screen>
    );
  }

  const usedIn = outfits.filter((o) => o.itemIds.includes(item.id));
  const added = formatMediumDate(toDateKey(new Date(item.createdAt)));
  const lastWorn = item.lastWornAt ? formatMediumDate(toDateKey(new Date(item.lastWornAt))) : 'Not logged yet';

  const handleDelete = () => {
    setConfirmDelete(false);
    deleteItem(item.id);
    showToast('Piece deleted from your closet.', 'default');
    navigation.back();
  };

  return (
    <Screen>
      <ScreenHeader
        title="Piece details"
        onBack={() => navigation.back()}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
            onPress={() => toggleItemFavorite(item.id)}
            style={({ pressed }) => [
              styles.headerHeart,
              { backgroundColor: colors.secondaryBg, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Ionicons name={item.favorite ? 'heart' : 'heart-outline'} size={20} color={item.favorite ? '#D6546A' : colors.text} />
          </Pressable>
        }
      />
      <ScreenScroll contentStyle={{ paddingTop: 8 }}>
        <View style={[styles.imageCard, { backgroundColor: colors.secondaryBg, borderColor: colors.border }, !dark ? shadows.card : null]}>
          <GarmentImage uri={item.imageUri} style={styles.image} accessibilityLabel={item.name} />
          {item.favorite ? (
            <View style={styles.favBadge}>
              <Ionicons name="heart" size={12} color="#D6546A" />
              <AppText variant="caption" color="#222222" style={{ fontSize: 11 }}>
                Favorite
              </AppText>
            </View>
          ) : null}
        </View>

        <View style={{ marginTop: 20 }}>
          <AppText variant="eyebrow" color={colors.accentDeep}>
            {CATEGORY_META[item.category].singular.toUpperCase()} · {item.type.toUpperCase()}
          </AppText>
          <AppText variant="h1" style={{ marginTop: 6 }}>
            {item.name}
          </AppText>
          <View style={styles.colorLine}>
            <View style={[styles.colorDot, { backgroundColor: item.colorHex, borderColor: colors.border }]} />
            <AppText variant="body" color={colors.textSecondary}>
              {item.color}
              {item.secondaryColors.length ? ` with ${item.secondaryColors.join(', ').toLowerCase()}` : ''} · {item.pattern}
            </AppText>
          </View>
        </View>

        <View style={styles.chipWrap}>
          {item.seasons.map((s) => (
            <Chip key={s} label={s} icon="partly-sunny-outline" small />
          ))}
          {item.styles.map((s) => (
            <Chip key={s} label={s} icon="sparkles-outline" small />
          ))}
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
          <InfoRow label="Category" value={item.category} />
          <InfoRow label="Type" value={item.type} />
          <InfoRow label="Pattern" value={item.pattern} />
          <InfoRow label="Added" value={added} />
          <InfoRow label="Times worn" value={item.wearCount === 0 ? 'Not worn yet' : `${item.wearCount} ${item.wearCount === 1 ? 'time' : 'times'}`} />
          <InfoRow label="Last worn" value={lastWorn} last />
        </View>

        {item.notes ? (
          <View style={[styles.notesCard, { backgroundColor: colors.accentSoft }]}>
            <AppText variant="label" color={colors.accentDeep}>
              NOTES
            </AppText>
            <AppText variant="body" color={colors.text} style={{ marginTop: 5 }}>
              {item.notes}
            </AppText>
          </View>
        ) : null}

        <View style={{ gap: 10, marginTop: 22 }}>
          <Button
            label="Edit details"
            icon="create-outline"
            onPress={() => navigation.push({ name: 'edit-item', itemId: item.id })}
          />
          <Button
            label={item.wearCount > 0 ? 'Wear it again today' : 'Wear it today'}
            icon="checkmark-circle-outline"
            variant="secondary"
            onPress={() => {
              logItemWear(item.id);
              showToast('Wear logged. Drobey will remember it.', 'success');
            }}
          />
          <Button
            label={item.dirty ? 'Mark clean' : 'Send to laundry'}
            icon={item.dirty ? 'checkmark-done-outline' : 'water-outline'}
            variant="outline"
            onPress={() => {
              updateItem(item.id, { dirty: !item.dirty, laundryAt: item.dirty ? undefined : new Date().toISOString() });
              showToast(item.dirty ? 'Moved back to your closet.' : 'Placed in laundry.', 'success');
            }}
          />
          {usedIn.length > 0 ? (
            <Button
              label={`Used in ${usedIn.length} ${usedIn.length === 1 ? 'outfit' : 'outfits'}`}
              icon="albums-outline"
              variant="outline"
              onPress={() => setRemoveConfirmOpen(true)}
            />
          ) : null}
        </View>

        <Pressable
          testID="delete-item"
          accessibilityRole="button"
          onPress={() => setConfirmDelete(true)}
          style={({ pressed }) => [styles.deleteLink, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Ionicons name="trash-outline" size={16} color={colors.danger} />
          <AppText variant="smallMedium" color={colors.danger}>
            Delete this piece
          </AppText>
        </Pressable>
      </ScreenScroll>

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete this piece?"
        message={
          usedIn.length > 0
            ? `“${item.name}” will be removed from your closet and from ${usedIn.length} ${usedIn.length === 1 ? 'outfit' : 'outfits'}. Outfits left empty are deleted too. This can't be undone.`
            : `“${item.name}” will be removed from your closet. This can't be undone.`
        }
        confirmLabel="Delete piece"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      <Sheet
        visible={removeConfirmOpen}
        onClose={() => setRemoveConfirmOpen(false)}
        title={`Used in ${usedIn.length} ${usedIn.length === 1 ? 'outfit' : 'outfits'}`}
      >
        {usedIn.map((outfit) => (
          <Pressable
            key={outfit.id}
            onPress={() => {
              setRemoveConfirmOpen(false);
              navigation.openOutfit(outfit.id);
            }}
            style={({ pressed }) => [
              styles.outfitRow,
              { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={[styles.outfitRowIcon, { backgroundColor: colors.elevated }]}>
              <Ionicons name="albums-outline" size={18} color={colors.accentDeep} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subtitle">{outfit.name}</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                {outfit.itemIds.length} {outfit.itemIds.length === 1 ? 'piece' : 'pieces'}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
          </Pressable>
        ))}
      </Sheet>
    </Screen>
  );
}

function InfoRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.infoRow,
        !last ? { borderBottomWidth: 1, borderBottomColor: colors.border } : null,
      ]}
    >
      <AppText variant="small" color={colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant="smallMedium" style={{ flex: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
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
  imageCard: {
    borderRadius: 30,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 1.05,
  },
  favBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  colorLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  infoCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: 15,
    marginTop: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 13,
  },
  notesCard: {
    borderRadius: radius.xl,
    padding: 16,
    marginTop: 14,
  },
  deleteLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 18,
  },
  outfitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
  },
  outfitRowIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
