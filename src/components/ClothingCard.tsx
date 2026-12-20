import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ClothingItem } from '../types';
import { useTheme, radius, shadows } from '../theme';
import { AppText } from './AppText';
import { GarmentImage } from './GarmentImage';
import { playCard } from '../lib/sounds';

interface ClothingCardProps {
  item: ClothingItem;
  onPress: () => void;
  onToggleFavorite?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ClothingCard({ item, onPress, onToggleFavorite, style }: ClothingCardProps) {
  const { colors, dark, radius } = useTheme();
  return (
    <Pressable
      testID={`clothing-card-${item.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${item.category}`}
      onPress={() => { playCard(); onPress(); }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg, opacity: pressed ? 0.88 : 1 },
        !dark ? shadows.card : null,
        style,
      ]}
    >
      <View style={styles.imageWrap}>
        <GarmentImage uri={item.imageUri} style={styles.image} accessibilityLabel={item.name} />
        {onToggleFavorite ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.favorite ? `Remove ${item.name} from favorites` : `Add ${item.name} to favorites`}
            hitSlop={8}
            onPress={onToggleFavorite}
            style={({ pressed }) => [styles.heart, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Ionicons
              name={item.favorite ? 'heart' : 'heart-outline'}
              size={17}
              color={item.favorite ? '#D6546A' : '#3A3340'}
            />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.info}>
        <AppText variant="smallMedium" numberOfLines={1} style={{ fontSize: 14 }}>
          {item.name}
        </AppText>
        <View style={styles.metaRow}>
          <View style={[styles.dot, { backgroundColor: item.colorHex, borderColor: colors.border }]} />
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={1} style={{ flex: 1 }}>
            {item.color} · {item.category}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#EFECE7',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heart: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 1,
  },
});
