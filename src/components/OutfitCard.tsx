import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ClothingItem, Outfit } from '../types';
import { useTheme, radius, shadows } from '../theme';
import { AppText } from './AppText';
import { OutfitCollage } from './OutfitCollage';

interface OutfitCardProps {
  outfit: Outfit;
  items: ClothingItem[];
  onPress: () => void;
  onToggleFavorite?: () => void;
  showDescription?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function OutfitCard({ outfit, items, onPress, onToggleFavorite, showDescription = false, style }: OutfitCardProps) {
  const { colors, dark, radius } = useTheme();
  return (
    <Pressable
      testID={`outfit-card-${outfit.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${outfit.name} outfit`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, opacity: pressed ? 0.88 : 1 },
        !dark ? shadows.card : null,
        style,
      ]}
    >
      <View style={styles.collageWrap}>
        <OutfitCollage items={items} radius={16} aspectRatio={showDescription ? 1.22 : 1.05} />
        {onToggleFavorite ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={outfit.favorite ? `Remove ${outfit.name} from favorites` : `Add ${outfit.name} to favorites`}
            hitSlop={8}
            onPress={onToggleFavorite}
            style={({ pressed }) => [styles.heart, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons
              name={outfit.favorite ? 'heart' : 'heart-outline'}
              size={17}
              color={outfit.favorite ? '#D6546A' : '#3A3340'}
            />
          </Pressable>
        ) : null}
        <View style={[styles.sourceBadge, { backgroundColor: outfit.source === 'drobey' ? colors.accent : 'rgba(255,255,255,0.92)' }]}>
          {outfit.source === 'drobey' ? (
            <Ionicons name="sparkles" size={11} color={colors.onAccent} />
          ) : null}
          <AppText variant="caption" color={outfit.source === 'drobey' ? colors.onAccent : '#3A3340'} style={{ fontSize: 11 }}>
            {outfit.source === 'drobey' ? 'Drobey' : 'My outfit'}
          </AppText>
        </View>
      </View>
      <View style={styles.info}>
        <AppText variant="subtitle" numberOfLines={1}>
          {outfit.name}
        </AppText>
        {showDescription && outfit.description ? (
          <AppText variant="small" color={colors.textSecondary} numberOfLines={2}>
            {outfit.description}
          </AppText>
        ) : null}
        <View style={styles.footer}>
          <Ionicons name="layers-outline" size={13} color={colors.textMuted} />
          <AppText variant="caption" color={colors.textMuted}>
            {items.length} {items.length === 1 ? 'piece' : 'pieces'}
          </AppText>
          {outfit.occasion ? (
            <>
              <View style={[styles.sep, { backgroundColor: colors.border }]} />
              <AppText variant="caption" color={colors.textMuted}>
                {outfit.occasion}
              </AppText>
            </>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 8,
  },
  collageWrap: {
    position: 'relative',
  },
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceBadge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  info: {
    paddingHorizontal: 6,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  sep: {
    width: 3,
    height: 3,
    borderRadius: 2,
    marginHorizontal: 2,
  },
});
