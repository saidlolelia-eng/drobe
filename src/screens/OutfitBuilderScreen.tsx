import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius, shadows } from '../theme';
import type { Category, Occasion } from '../types';
import { CATEGORIES, OCCASIONS } from '../lib/constants';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { EmptyState } from '../components/EmptyState';
import { GarmentImage } from '../components/GarmentImage';
import { InputField } from '../components/InputField';
import { OutfitCollage } from '../components/OutfitCollage';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';

type CategoryFilter = Category | 'All';

export function OutfitBuilderScreen({ outfitId }: { outfitId?: string }) {
  const navigation = useNavigation();
  const { colors, dark } = useTheme();
  const items = useAppStore((s) => s.items);
  const outfits = useAppStore((s) => s.outfits);
  const addOutfit = useAppStore((s) => s.addOutfit);
  const updateOutfit = useAppStore((s) => s.updateOutfit);
  const showToast = useAppStore((s) => s.showToast);

  const existing = outfitId ? outfits.find((o) => o.id === outfitId) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [occasion, setOccasion] = useState<Occasion | ''>(
    existing?.occasion && OCCASIONS.includes(existing.occasion as Occasion) ? (existing.occasion as Occasion) : '',
  );
  const [favorite, setFavorite] = useState(existing?.favorite ?? false);
  const [selectedIds, setSelectedIds] = useState<string[]>(existing ? [...existing.itemIds] : []);
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [errors, setErrors] = useState<{ name?: string; pieces?: string }>({});

  const itemById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const previewItems = useMemo(
    () => selectedIds.map((id) => itemById.get(id)).filter((i): i is NonNullable<typeof i> => Boolean(i)),
    [selectedIds, itemById],
  );
  const availableCategories = useMemo(
    () => CATEGORIES.filter((c) => items.some((i) => i.category === c)),
    [items],
  );
  const gridItems = useMemo(() => {
    const list = category === 'All' ? items : items.filter((i) => i.category === category);
    return [...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [items, category]);

  if (outfitId && !existing) {
    return (
      <Screen>
        <ScreenHeader title="Edit outfit" onBack={() => navigation.back()} />
        <EmptyState
          icon="alert-circle-outline"
          title="This outfit is no longer here"
          message="It may have been deleted. Go back to your outfits to pick another look."
          actionLabel="Back to outfits"
          onAction={() => navigation.navigateTab('outfits')}
        />
      </Screen>
    );
  }

  if (items.length === 0) {
    return (
      <Screen>
        <ScreenHeader title={existing ? 'Edit outfit' : 'Build an outfit'} onBack={() => navigation.back()} />
        <EmptyState
          mascot
          title="Your closet needs pieces first"
          message="Add a few pieces to your closet. Then you can pick them here and build any look you like."
          actionLabel="Add clothing"
          actionIcon="add"
          onAction={() => navigation.push({ name: 'add-item' })}
        />
      </Screen>
    );
  }

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setErrors((prev) => (prev.pieces ? { ...prev, pieces: undefined } : prev));
  };

  const save = () => {
    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = 'Give this outfit a name, like “Friday Date Night”.';
    if (selectedIds.length === 0) nextErrors.pieces = 'Pick at least one piece for this outfit.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('Add a name and at least one piece.', 'error');
      return;
    }
    const payload = {
      name: name.trim(),
      description: description.trim(),
      itemIds: selectedIds,
      favorite,
      occasion: occasion || undefined,
    };
    if (existing) {
      updateOutfit(existing.id, { ...payload, source: existing.source });
      showToast('Outfit changes saved.', 'success');
      navigation.back();
    } else {
      const id = addOutfit({ ...payload, source: 'manual' });
      showToast('Outfit saved to your collection.', 'success');
      navigation.openOutfit(id);
    }
  };

  return (
    <Screen>
      <ScreenHeader title={existing ? 'Edit outfit' : 'Build an outfit'} onBack={() => navigation.back()} />
      <ScreenScroll contentStyle={{ paddingTop: 8 }} keyboard bottomExtra={24}>
        {/* Live preview */}
        <View
          style={[
            styles.previewCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            !dark ? shadows.card : null,
          ]}
        >
          <OutfitCollage items={previewItems} radius={20} aspectRatio={1.25} />
          <View style={styles.previewMeta}>
            <AppText variant="caption" color={colors.textSecondary}>
              {previewItems.length === 0
                ? 'Your preview will show here'
                : `${previewItems.length} ${previewItems.length === 1 ? 'piece' : 'pieces'} selected`}
            </AppText>
          </View>
        </View>

        <View style={{ gap: 18, marginTop: 18 }}>
          <InputField
            label="OUTFIT NAME"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name && text.trim()) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            placeholder="e.g. Easy Sunday"
            maxLength={60}
            error={errors.name}
            testID="outfit-name"
          />
          <InputField
            label="DESCRIPTION (OPTIONAL)"
            value={description}
            onChangeText={setDescription}
            placeholder="What makes this look work?"
            multiline
            maxLength={300}
          />

          <View style={{ gap: 9 }}>
            <AppText variant="label" color={colors.textSecondary}>
              OCCASION (OPTIONAL)
            </AppText>
            <View style={styles.chipWrap}>
              {OCCASIONS.map((o) => (
                <Chip
                  key={o}
                  label={o}
                  small
                  selected={occasion === o}
                  onPress={() => setOccasion((prev) => (prev === o ? '' : o))}
                />
              ))}
            </View>
          </View>

          <View style={[styles.favRow, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color="#D6546A" />
            <AppText variant="subtitle" style={{ flex: 1 }}>
              Add to favorites
            </AppText>
            <Switch
              value={favorite}
              onValueChange={setFavorite}
              trackColor={{ false: colors.border, true: colors.accent }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Favorite this outfit"
            />
          </View>
        </View>

        {/* Selected tray */}
        <View style={styles.sectionHead}>
          <AppText variant="title">Selected pieces</AppText>
          {selectedIds.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedIds([])}
              hitSlop={8}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <AppText variant="smallMedium" color={colors.accentDeep}>
                Clear all
              </AppText>
            </Pressable>
          ) : null}
        </View>
        {errors.pieces ? (
          <AppText variant="caption" color={colors.danger} style={{ marginTop: -6, marginBottom: 8 }}>
            {errors.pieces}
          </AppText>
        ) : null}
        {previewItems.length === 0 ? (
          <View style={[styles.trayEmpty, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <Ionicons name="add-circle-outline" size={18} color={colors.textMuted} />
            <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
              Tap pieces below to add them to your outfit.
            </AppText>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingRight: 4 }}
          >
            {previewItems.map((item) => (
              <View
                key={item.id}
                style={[styles.trayItem, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}
              >
                <GarmentImage uri={item.imageUri} style={styles.trayImage} accessibilityLabel={item.name} />
                <Pressable
                  testID={`tray-remove-${item.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.name}`}
                  hitSlop={8}
                  onPress={() => toggleItem(item.id)}
                  style={styles.trayRemove}
                >
                  <Ionicons name="close" size={13} color="#FFFFFF" />
                </Pressable>
                <AppText variant="caption" numberOfLines={1} style={styles.trayLabel}>
                  {item.name}
                </AppText>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Closet picker */}
        <View style={styles.sectionHead}>
          <AppText variant="title">Pick from your closet</AppText>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
          style={{ marginBottom: 12 }}
        >
          <Chip
            label="All"
            small
            selected={category === 'All'}
            onPress={() => setCategory('All')}
            testID="builder-cat-All"
          />
          {availableCategories.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              small
              selected={category === cat}
              onPress={() => setCategory(category === cat ? 'All' : cat)}
              testID={`builder-cat-${cat}`}
            />
          ))}
        </ScrollView>

        {gridItems.length === 0 ? (
          <View style={[styles.trayEmpty, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
            <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
              No pieces in this category yet.
            </AppText>
          </View>
        ) : (
          <View style={styles.grid}>
            {gridItems.map((item) => {
              const selected = selectedIds.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  testID={`builder-item-${item.id}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${selected ? 'Remove' : 'Add'} ${item.name}`}
                  onPress={() => toggleItem(item.id)}
                  style={({ pressed }) => [
                    styles.gridCell,
                    {
                      backgroundColor: colors.surface,
                      borderColor: selected ? colors.accentDeep : colors.border,
                      borderWidth: selected ? 2 : 1,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={styles.gridImageWrap}>
                    <GarmentImage uri={item.imageUri} style={styles.gridImage} accessibilityLabel={item.name} />
                    <View
                      style={[
                        styles.check,
                        { backgroundColor: selected ? colors.accentDeep : 'rgba(255,255,255,0.9)' },
                      ]}
                    >
                      <Ionicons
                        name={selected ? 'checkmark' : 'add'}
                        size={14}
                        color={selected ? '#FFFFFF' : '#3A3340'}
                      />
                    </View>
                  </View>
                  <AppText variant="caption" numberOfLines={1} style={{ marginTop: 6, paddingHorizontal: 4 }}>
                    {item.name}
                  </AppText>
                  <AppText
                    variant="caption"
                    color={colors.textMuted}
                    numberOfLines={1}
                    style={{ paddingHorizontal: 4, marginTop: 1, fontSize: 11 }}
                  >
                    {item.color}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={{ marginTop: 24 }}>
          <Button
            testID="save-outfit"
            label={existing ? 'Save changes' : 'Save outfit'}
            icon={existing ? 'checkmark' : 'bookmark-outline'}
            size="lg"
            onPress={save}
          />
        </View>
      </ScreenScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewCard: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 8,
  },
  previewMeta: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  favRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 24,
    marginBottom: 12,
  },
  trayEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 14,
  },
  trayItem: {
    width: 78,
    borderRadius: 16,
    borderWidth: 1,
    padding: 5,
    position: 'relative',
  },
  trayImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 11,
  },
  trayRemove: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(17,17,17,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trayLabel: {
    marginTop: 5,
    paddingHorizontal: 2,
    fontSize: 11,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridCell: {
    width: '31.4%',
    borderRadius: radius.md,
    padding: 5,
    paddingBottom: 8,
  },
  gridImageWrap: {
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 11,
  },
  check: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
