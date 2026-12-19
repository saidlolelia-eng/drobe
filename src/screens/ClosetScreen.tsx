import { useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius } from '../theme';
import type { Category, ClothingItem, Season, Style } from '../types';
import { CATEGORIES, COLORS, SEASONS, STYLES } from '../lib/constants';
import { dirtyItems, cleanClosetItems } from '../lib/laundry';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { ClothingCard } from '../components/ClothingCard';
import { FadeIn } from '../components/FadeIn';
import { GarmentImage } from '../components/GarmentImage';
import { ClosetSlider } from '../components/ClosetSlider';
import { EmptyState } from '../components/EmptyState';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';
import { Sheet } from '../components/Sheet';

type CategoryFilter = Category | 'All';

export function ClosetScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const items = useAppStore((s) => s.items);
  const updateItem = useAppStore((s) => s.updateItem);
  const toggleItemFavorite = useAppStore((s) => s.toggleItemFavorite);
  const seedDemoCloset = useAppStore((s) => s.seedDemoCloset);
  const showToast = useAppStore((s) => s.showToast);
  const closetViewMode = useAppStore((s) => s.closetViewMode);
  const setClosetViewMode = useAppStore((s) => s.setClosetViewMode);
  const dirtyCount = dirtyItems(items).length;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSeasons, setSelectedSeasons] = useState<Season[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<Style[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selected3DItem, setSelected3DItem] = useState<ClothingItem | null>(null);

  const favorites = items.filter((i) => i.favorite).length;
  const activeCount =
    (category !== 'All' ? 1 : 0) +
    selectedColors.length +
    selectedSeasons.length +
    selectedStyles.length +
    (favoritesOnly ? 1 : 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...items]
      .filter((item) => !item.dirty)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .filter((item) => {
        if (category !== 'All' && item.category !== category) return false;
        if (favoritesOnly && !item.favorite) return false;
        if (selectedColors.length) {
          const match = selectedColors.some(
            (c) =>
              item.color.toLowerCase() === c.toLowerCase() ||
              item.secondaryColors.some((s) => s.toLowerCase() === c.toLowerCase()),
          );
          if (!match) return false;
        }
        if (selectedSeasons.length) {
          if (!item.seasons.includes('All seasons') && !selectedSeasons.some((s) => item.seasons.includes(s))) return false;
        }
        if (selectedStyles.length) {
          if (!selectedStyles.some((s) => item.styles.includes(s))) return false;
        }
        if (q) {
          const haystack = [item.name, item.type, item.color, item.category, item.pattern, ...item.styles, ...item.seasons, item.notes]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });
  }, [items, query, category, favoritesOnly, selectedColors, selectedSeasons, selectedStyles]);

  const toggle = <T,>(list: T[], value: T, setter: (next: T[]) => void) => {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const clearFilters = () => {
    setCategory('All');
    setSelectedColors([]);
    setSelectedSeasons([]);
    setSelectedStyles([]);
    setFavoritesOnly(false);
    setQuery('');
  };

  const filterSummary = [
    category !== 'All' ? category : null,
    ...selectedColors,
    ...selectedSeasons,
    ...selectedStyles,
    favoritesOnly ? 'Favorites' : null,
  ].filter(Boolean) as string[];

  const addDemo = () => {
    seedDemoCloset();
    showToast('Demo closet added. Edit or delete anything you like.', 'success');
  };

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR COLLECTION"
        title="My Closet"
        subtitle={items.length ? `${items.length} ${items.length === 1 ? 'piece' : 'pieces'} · ${favorites} ${favorites === 1 ? 'favorite' : 'favorites'}` : 'Your digital wardrobe starts here.'}
        right={
          <Pressable
            testID="closet-add"
            accessibilityRole="button"
            accessibilityLabel="Add clothing"
            onPress={() => navigation.push({ name: 'add-item' })}
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Ionicons name="add" size={24} color={colors.onPrimary} />
          </Pressable>
        }
      />

      {items.length > 0 ? (
        <>
          <View style={{ paddingHorizontal: 20, paddingBottom: 8, flexDirection: 'row', gap: 8 }}>
            <Pressable
              testID="closet-view-grid"
              accessibilityRole="button"
              onPress={() => setClosetViewMode('grid')}
              style={({ pressed }) => [
                styles.viewToggle,
                { backgroundColor: closetViewMode === 'grid' ? colors.primary : colors.inputBg, borderColor: colors.border, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Ionicons name="grid-outline" size={16} color={closetViewMode === 'grid' ? colors.onPrimary : colors.text} />
              <AppText variant="smallMedium" color={closetViewMode === 'grid' ? colors.onPrimary : colors.text}>Grid</AppText>
            </Pressable>
            <Pressable
              testID="closet-view-slider"
              accessibilityRole="button"
              onPress={() => setClosetViewMode('slider')}
              style={({ pressed }) => [
                styles.viewToggle,
                { backgroundColor: closetViewMode === 'slider' ? colors.primary : colors.inputBg, borderColor: colors.border, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Ionicons name="albums-outline" size={16} color={closetViewMode === 'slider' ? colors.onPrimary : colors.text} />
              <AppText variant="smallMedium" color={closetViewMode === 'slider' ? colors.onPrimary : colors.text}>Slider</AppText>
            </Pressable>
            <Pressable
              testID="closet-view-laundry"
              accessibilityRole="button"
              onPress={() => setClosetViewMode('laundry')}
              style={({ pressed }) => [
                styles.viewToggle,
                { backgroundColor: closetViewMode === 'laundry' ? colors.primary : colors.inputBg, borderColor: colors.border, opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
              ]}
            >
              <Ionicons name="water-outline" size={16} color={closetViewMode === 'laundry' ? colors.onPrimary : colors.text} />
              <AppText variant="smallMedium" color={closetViewMode === 'laundry' ? colors.onPrimary : colors.text}>Laundry{dirtyCount ? ` · ${dirtyCount}` : ''}</AppText>
            </Pressable>
          </View>

          {closetViewMode === 'slider' ? (
            <ScreenScroll hasNav contentStyle={{ paddingTop: 10 }}>
              <ClosetSlider
                items={items}
                onSelectItem={setSelected3DItem}
                onAdd={() => navigation.push({ name: 'add-item' })}
              />
            </ScreenScroll>
          ) : closetViewMode === 'laundry' ? (
            <ScreenScroll hasNav contentStyle={{ paddingTop: 10, paddingHorizontal: 20 }}>
              <View style={{ gap: 12 }}>
                <AppText variant="h2">Laundry</AppText>
                <AppText variant="small" color={colors.textSecondary}>
                  Dirty clothes wait here. Tap Mark Clean to move them back to your closet.
                </AppText>
                {dirtyItems(items).length === 0 ? (
                  <EmptyState
                    icon="water-outline"
                    title="Laundry is empty"
                    message="Mark a piece as dirty from its details to place it here."
                  />
                ) : (
                  <>
                    {dirtyItems(items).map((item) => (
                      <View key={item.id} style={[styles.laundryRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={[styles.laundrySwatch, { backgroundColor: item.colorHex }]} />
                        <View style={{ flex: 1 }}>
                          <AppText variant="subtitle">{item.name}</AppText>
                          <AppText variant="caption" color={colors.textSecondary}>
                            {item.color} · {item.category}
                          </AppText>
                        </View>
                        <Button
                          testID={`laundry-clean-${item.id}`}
                          label="Mark Clean"
                          size="sm"
                          variant="secondary"
                          fullWidth={false}
                          onPress={() => {
                            updateItem(item.id, { dirty: false, laundryAt: undefined });
                            showToast('Moved back to your closet.', 'success');
                          }}
                        />
                      </View>
                    ))}
                    <Button
                      testID="laundry-clean-all"
                      label="Mark all clean"
                      variant="outline"
                      onPress={() => {
                        dirtyItems(items).forEach((item) => updateItem(item.id, { dirty: false, laundryAt: undefined }));
                        showToast('Laundry cleared.', 'success');
                      }}
                    />
                  </>
                )}
              </View>
            </ScreenScroll>
          ) : (
            <>
          <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
            <View style={[styles.searchBar, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={19} color={colors.textMuted} />
              <TextInput
                testID="closet-search"
                value={query}
                onChangeText={setQuery}
                placeholder="Search shirts, colors, styles…"
                placeholderTextColor={colors.textMuted}
                style={[styles.searchInput, { color: colors.text }]}
                autoCorrect={false}
                returnKeyType="search"
                selectionColor={colors.accentDeep}
              />
              {query.length > 0 ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={19} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={{ paddingBottom: 6 }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              <Chip label="All" selected={category === 'All'} onPress={() => setCategory('All')} testID="closet-cat-all" />
              {CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  label={cat}
                  selected={category === cat}
                  onPress={() => setCategory(category === cat ? 'All' : cat)}
                  testID={`closet-cat-${cat}`}
                />
              ))}
            </ScrollView>
          </View>

          <View style={[styles.filterRow, { paddingHorizontal: 20 }]}>
            <Chip
              label={activeCount > 0 ? `Filters · ${activeCount}` : 'Filters'}
              icon="options-outline"
              selected={filterOpen || activeCount > 0}
              onPress={() => setFilterOpen(true)}
              testID="closet-filters"
            />
            <Chip
              label="Favorites"
              icon={favoritesOnly ? 'heart' : 'heart-outline'}
              selected={favoritesOnly}
              onPress={() => setFavoritesOnly((v) => !v)}
              testID="closet-favorites-filter"
            />
            <View style={{ flex: 1 }} />
            <AppText variant="caption" color={colors.textMuted}>
              {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
            </AppText>
          </View>

          <ScreenScroll hasNav contentStyle={{ paddingTop: 10 }}>
            {filterSummary.length > 0 ? (
              <View style={styles.summaryRow}>
                <AppText variant="small" color={colors.textSecondary} style={{ flex: 1 }} numberOfLines={2}>
                  {filterSummary.join(' · ')}
                </AppText>
                <Pressable onPress={clearFilters} hitSlop={8} accessibilityRole="button">
                  <AppText variant="smallMedium" color={colors.accentDeep}>
                    Clear all
                  </AppText>
                </Pressable>
              </View>
            ) : null}

            {filtered.length === 0 ? (
              <EmptyState
                icon="search-outline"
                title="Nothing matches yet"
                message="Try a different search, or clear a filter to see more of your closet."
                actionLabel="Clear search & filters"
                onAction={clearFilters}
              />
            ) : (
              <View style={styles.grid}>
                {filtered.map((item, index) => (
                  <FadeIn key={item.id} delay={index * 36} style={styles.gridCell}>
                    <ClothingCard
                      item={item}
                      onPress={() => navigation.push({ name: 'item-detail', itemId: item.id })}
                      onToggleFavorite={() => toggleItemFavorite(item.id)}
                    />
                  </FadeIn>
                ))}
                {filtered.length % 2 === 1 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Add another piece"
                    onPress={() => navigation.push({ name: 'add-item' })}
                    style={({ pressed }) => [
                      styles.addGhost,
                      { backgroundColor: colors.inputBg, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <View style={[styles.addGhostIcon, { backgroundColor: colors.accentSoft }]}>
                      <Ionicons name="add" size={22} color={colors.accentDeep} />
                    </View>
                    <AppText variant="smallMedium" color={colors.textSecondary}>
                      Add a piece
                    </AppText>
                  </Pressable>
                ) : null}
              </View>
            )}
          </ScreenScroll>
            </>
          )}
        </>
      ) : (
        <ScreenScroll hasNav contentStyle={{ paddingTop: 24 }}>
          <EmptyState
            mascot
            title="Your closet is ready for its first piece"
            message="Snap a photo or choose one from your gallery. Drobey will help name it, tag it and style it."
            actionLabel="Add clothing"
            actionIcon="camera-outline"
            onAction={() => navigation.push({ name: 'add-item' })}
            secondaryLabel="Explore with a demo closet"
            onSecondary={addDemo}
          />
        </ScreenScroll>
      )}

      <Sheet
        visible={!!selected3DItem}
        onClose={() => setSelected3DItem(null)}
        title={selected3DItem?.name ?? 'Item'}
        subtitle={selected3DItem ? `${selected3DItem.color} · ${selected3DItem.category}` : undefined}
      >
        {selected3DItem ? (
          <View style={{ gap: 12 }}>
            <View style={{ height: 200, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.secondaryBg }}>
              {selected3DItem.imageUri ? (
                <GarmentImage uri={selected3DItem.imageUri} style={{ width: '100%', height: '100%' }} accessibilityLabel={selected3DItem.name} />
              ) : (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: selected3DItem.colorHex }}>
                  <Ionicons name="shirt-outline" size={40} color="#fff" />
                </View>
              )}
            </View>
            <AppText variant="body">{selected3DItem.type}</AppText>
            <AppText variant="small" color={colors.textSecondary}>Color: {selected3DItem.color}</AppText>
            <AppText variant="small" color={colors.textSecondary}>Pattern: {selected3DItem.pattern}</AppText>
            <AppText variant="small" color={colors.textSecondary}>Seasons: {selected3DItem.seasons.join(', ')}</AppText>
            <AppText variant="small" color={colors.textSecondary}>Styles: {selected3DItem.styles.join(', ')}</AppText>
            {selected3DItem.notes ? <AppText variant="small" color={colors.textSecondary}>Notes: {selected3DItem.notes}</AppText> : null}
            <Button label="Close" variant="secondary" onPress={() => setSelected3DItem(null)} />
          </View>
        ) : null}
      </Sheet>

      <Sheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter your closet"
        subtitle="Mix and match to find the right piece."
        testID="closet-filter-sheet"
      >
        <FilterSection title="Category">
          <Chip label="All" selected={category === 'All'} onPress={() => setCategory('All')} small />
          {CATEGORIES.map((cat) => (
            <Chip key={cat} label={cat} selected={category === cat} onPress={() => setCategory(cat)} small />
          ))}
        </FilterSection>

        <FilterSection title="Color">
          {COLORS.map((c) => (
            <Chip
              key={c.name}
              label={c.name}
              swatch={c.hex}
              selected={selectedColors.includes(c.name)}
              onPress={() => toggle(selectedColors, c.name, setSelectedColors)}
              small
            />
          ))}
        </FilterSection>

        <FilterSection title="Season">
          {SEASONS.map((s) => (
            <Chip
              key={s}
              label={s}
              selected={selectedSeasons.includes(s)}
              onPress={() => toggle(selectedSeasons, s, setSelectedSeasons)}
              small
            />
          ))}
        </FilterSection>

        <FilterSection title="Style">
          {STYLES.map((s) => (
            <Chip
              key={s}
              label={s}
              selected={selectedStyles.includes(s)}
              onPress={() => toggle(selectedStyles, s, setSelectedStyles)}
              small
            />
          ))}
        </FilterSection>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label="Reset" variant="secondary" onPress={clearFilters} style={{ flex: 1 }} />
          <Button label={`Show ${filtered.length} ${filtered.length === 1 ? 'piece' : 'pieces'}`} onPress={() => setFilterOpen(false)} style={{ flex: 1.5 }} />
        </View>
      </Sheet>
    </Screen>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 9 }}>
      <AppText variant="label" color={colors.textSecondary}>
        {title}
      </AppText>
      <View style={styles.chipWrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  searchBar: {
    height: 50,
    borderRadius: 17,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 9,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'DMSans_400Regular',
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: 0,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  gridCell: {
    width: '48%',
  },
  addGhost: {
    width: '48%',
    minHeight: 190,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  addGhostIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  laundryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
  },
  laundrySwatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
});
