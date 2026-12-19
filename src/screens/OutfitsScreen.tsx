import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type OutfitsMode } from '../navigation';
import { useAppStore } from '../store/useAppStore';
import { useTheme, radius } from '../theme';
import { AppText } from '../components/AppText';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { EmptyState } from '../components/EmptyState';
import { OutfitCard } from '../components/OutfitCard';
import { OutfitGenerator } from '../components/OutfitGenerator';
import { Screen, ScreenScroll } from '../components/Screen';
import { ScreenHeader } from '../components/ScreenHeader';

export function OutfitsScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const outfits = useAppStore((s) => s.outfits);
  const outfitHistory = useAppStore((s) => s.outfitHistory);
  const items = useAppStore((s) => s.items);
  const toggleOutfitFavorite = useAppStore((s) => s.toggleOutfitFavorite);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const mode = navigation.outfitsMode;
  const setMode = navigation.setOutfitsMode;
  const favorites = outfits.filter((o) => o.favorite).length;

  const sorted = useMemo(() => [...outfits].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)), [outfits]);
  const visible = favoritesOnly ? sorted.filter((o) => o.favorite) : sorted;

  return (
    <Screen>
      <ScreenHeader
        eyebrow="STYLED BY YOU"
        title="Outfits"
        subtitle={
          outfits.length
            ? `${outfits.length} ${outfits.length === 1 ? 'outfit' : 'outfits'} saved · ${favorites} ${favorites === 1 ? 'favorite' : 'favorites'}`
            : 'Build a look yourself or let Drobey pick.'
        }
      />

      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <View style={[styles.segment, { backgroundColor: colors.secondaryBg, borderColor: colors.border }]}>
          <SegmentButton
            label="My Outfits"
            icon="albums-outline"
            active={mode === 'saved'}
            onPress={() => setMode('saved')}
            testID="outfits-tab-saved"
          />
          <SegmentButton
            label="Drobey Generate"
            icon="sparkles-outline"
            active={mode === 'generate'}
            onPress={() => setMode('generate')}
            testID="outfits-tab-generate"
          />
        </View>
      </View>

      <ScreenScroll hasNav contentStyle={{ paddingTop: 12 }}>
        {mode === 'generate' ? (
          <OutfitGenerator />
        ) : outfits.length === 0 ? (
          <EmptyState
            mascot
            title="No outfits yet"
            message="Let Drobey build one from your closet in seconds, or pick the pieces yourself and save a look that feels like you."
            actionLabel="Generate with Drobey"
            actionIcon="sparkles-outline"
            onAction={() => setMode('generate')}
            secondaryLabel="Build one manually"
            onSecondary={() => navigation.push({ name: 'outfit-builder' })}
          />
        ) : (
          <>
            <View style={styles.actionRow}>
              <Button
                testID="outfits-build"
                label="Build an outfit"
                icon="add"
                onPress={() => navigation.push({ name: 'outfit-builder' })}
                style={{ flex: 1 }}
              />
              {favorites > 0 ? (
                <Chip
                  label={`Favorites · ${favorites}`}
                  icon={favoritesOnly ? 'heart' : 'heart-outline'}
                  selected={favoritesOnly}
                  onPress={() => setFavoritesOnly((v) => !v)}
                />
              ) : null}
            </View>

            {outfitHistory.length > 0 ? (
              <View style={{ marginBottom: 12 }}>
                <AppText variant="label" color={colors.textSecondary} style={{ marginBottom: 6 }}>
                  RECENTLY WORN
                </AppText>
                <View style={{ gap: 6 }}>
                  {outfitHistory.slice(0, 5).map((h) => {
                    const o = outfits.find((x) => x.id === h.outfitId);
                    if (!o) return null;
                    return (
                      <Pressable
                        key={h.id}
                        onPress={() => navigation.openOutfit(o.id)}
                        style={({ pressed }) => [styles.historyRow, { backgroundColor: colors.secondaryBg, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
                      >
                        <Ionicons name={h.kind === 'planned' ? 'calendar-outline' : 'checkmark-circle-outline'} size={16} color={colors.accentDeep} />
                        <AppText variant="small" style={{ flex: 1 }} numberOfLines={1}>
                          {o.name}
                        </AppText>
                        <AppText variant="caption" color={colors.textMuted}>
                          {h.date}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
            {visible.length === 0 ? (
              <EmptyState
                compact
                icon="heart-outline"
                title="No favorites yet"
                message="Tap the heart on an outfit you love and it will show up here."
                actionLabel="Show all outfits"
                onAction={() => setFavoritesOnly(false)}
              />
            ) : (
              <View style={{ gap: 14 }}>
                {visible.map((outfit) => (
                  <OutfitCard
                    key={outfit.id}
                    outfit={outfit}
                    items={items.filter((i) => outfit.itemIds.includes(i.id))}
                    showDescription
                    onPress={() => navigation.openOutfit(outfit.id)}
                    onToggleFavorite={() => toggleOutfitFavorite(outfit.id)}
                  />
                ))}
              </View>
            )}
          </>
        )}
      </ScreenScroll>
    </Screen>
  );
}

function SegmentButton({
  label,
  icon,
  active,
  onPress,
  testID,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  active: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.segmentButton,
        { backgroundColor: active ? colors.primary : 'transparent', opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <Ionicons name={icon} size={16} color={active ? colors.onPrimary : colors.textSecondary} />
      <AppText variant="smallMedium" color={active ? colors.onPrimary : colors.textSecondary} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    height: 42,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 6,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
});
