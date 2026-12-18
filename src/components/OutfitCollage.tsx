import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ClothingItem, OutfitSlot } from '../types';
import { slotForCategory } from '../lib/constants';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { GarmentImage } from './GarmentImage';

const DISPLAY_ORDER: OutfitSlot[] = ['top', 'dress', 'bottom', 'outer', 'shoes', 'accessory'];

export function sortOutfitItems(items: ClothingItem[]): ClothingItem[] {
  return [...items].sort(
    (a, b) => DISPLAY_ORDER.indexOf(slotForCategory(a.category)) - DISPLAY_ORDER.indexOf(slotForCategory(b.category)),
  );
}

interface OutfitCollageProps {
  items: ClothingItem[];
  style?: StyleProp<ViewStyle>;
  radius?: number;
  aspectRatio?: number;
}

function Tile({ uri, extra }: { uri: string; extra?: number }) {
  return (
    <View style={styles.tile}>
      <GarmentImage uri={uri} style={styles.tileImage} />
      {extra ? (
        <View style={styles.more}>
          <AppText variant="title" color="#FFFFFF">
            +{extra}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

export function OutfitCollage({ items, style, radius = 18, aspectRatio = 1.08 }: OutfitCollageProps) {
  const { colors } = useTheme();
  const sorted = sortOutfitItems(items);
  const visible = sorted.slice(0, 6);
  const extra = sorted.length - visible.length;

  const container = [
    styles.collage,
    { backgroundColor: colors.secondaryBg, borderRadius: radius, aspectRatio },
    style,
  ];

  if (!visible.length) {
    return (
      <View style={[...container, styles.empty]}>
        <AppText variant="small" color={colors.textMuted}>
          No pieces yet
        </AppText>
      </View>
    );
  }
  if (visible.length === 1) {
    return (
      <View style={container}>
        <Tile uri={visible[0].imageUri} />
      </View>
    );
  }
  if (visible.length === 2) {
    return (
      <View style={[container, styles.row]}>
        <Tile uri={visible[0].imageUri} />
        <Tile uri={visible[1].imageUri} />
      </View>
    );
  }
  if (visible.length === 3) {
    return (
      <View style={[container, styles.row]}>
        <View style={styles.flex}>
          <Tile uri={visible[0].imageUri} />
        </View>
        <View style={[styles.flex, styles.col]}>
          <Tile uri={visible[1].imageUri} />
          <Tile uri={visible[2].imageUri} />
        </View>
      </View>
    );
  }
  if (visible.length === 4) {
    return (
      <View style={[container, styles.col]}>
        <View style={styles.row}>
          <Tile uri={visible[0].imageUri} />
          <Tile uri={visible[1].imageUri} />
        </View>
        <View style={styles.row}>
          <Tile uri={visible[2].imageUri} />
          <Tile uri={visible[3].imageUri} />
        </View>
      </View>
    );
  }
  if (visible.length === 5) {
    return (
      <View style={[container, styles.col]}>
        <View style={[styles.row, { flex: 0.55 }]}>
          <Tile uri={visible[0].imageUri} />
          <Tile uri={visible[1].imageUri} />
        </View>
        <View style={[styles.row, { flex: 0.45 }]}>
          <Tile uri={visible[2].imageUri} />
          <Tile uri={visible[3].imageUri} />
          <Tile uri={visible[4].imageUri} extra={extra} />
        </View>
      </View>
    );
  }
  return (
    <View style={[container, styles.col]}>
      <View style={styles.row}>
        <Tile uri={visible[0].imageUri} />
        <Tile uri={visible[1].imageUri} />
        <Tile uri={visible[2].imageUri} />
      </View>
      <View style={styles.row}>
        <Tile uri={visible[3].imageUri} />
        <Tile uri={visible[4].imageUri} />
        <Tile uri={visible[5].imageUri} extra={extra} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  collage: {
    width: '100%',
    overflow: 'hidden',
    padding: 4,
    gap: 4,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  col: {
    flex: 1,
    flexDirection: 'column',
    gap: 4,
  },
  flex: {
    flex: 1,
  },
  tile: {
    flex: 1,
    borderRadius: 11,
    overflow: 'hidden',
    backgroundColor: '#ECE8E2',
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  more: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(17,17,17,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
